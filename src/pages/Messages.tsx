import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useConversations, useDirectMessages, useSendMessage } from '@/hooks/useMessages';
import { MessageCircle, Send, ArrowLeft, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function Messages() {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [selectedPartner, setSelectedPartner] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');

  const { conversations, isLoading: convLoading } = useConversations();
  const { messages, isLoading: msgLoading } = useDirectMessages(selectedPartner || '');
  const sendMessage = useSendMessage();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    navigate('/login');
    return null;
  }

  const selectedConversation = conversations.find(c => c.partner_id === selectedPartner);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartner || !newMessage.trim()) return;

    await sendMessage.mutateAsync({
      receiverId: selectedPartner,
      content: newMessage.trim(),
      gigId: selectedConversation?.gig_id,
    });
    setNewMessage('');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-bold">Messages</h1>
          <p className="text-muted-foreground">Chat with gig owners and freelancers</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Conversations List */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Conversations
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {convLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No conversations yet
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {conversations.map((conv) => (
                    <button
                      key={conv.partner_id}
                      onClick={() => setSelectedPartner(conv.partner_id)}
                      className={`flex w-full items-start gap-3 border-b p-4 text-left transition-colors hover:bg-muted/50 ${
                        selectedPartner === conv.partner_id ? 'bg-muted' : ''
                      }`}
                    >
                      <Avatar>
                        <AvatarFallback>
                          {conv.partner_name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium">{conv.partner_name}</span>
                          {conv.unread_count > 0 && (
                            <Badge variant="default" className="h-5 min-w-5 justify-center">
                              {conv.unread_count}
                            </Badge>
                          )}
                        </div>
                        {conv.gig_title && (
                          <p className="truncate text-xs text-primary">{conv.gig_title}</p>
                        )}
                        <p className="truncate text-sm text-muted-foreground">
                          {conv.last_message}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(conv.last_message_at), { addSuffix: true })}
                        </p>
                      </div>
                    </button>
                  ))}
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className="lg:col-span-2">
            {selectedPartner ? (
              <>
                <CardHeader className="border-b">
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="lg:hidden"
                      onClick={() => setSelectedPartner(null)}
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <Avatar>
                      <AvatarFallback>
                        {selectedConversation?.partner_name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle>{selectedConversation?.partner_name}</CardTitle>
                      {selectedConversation?.gig_title && (
                        <p className="text-sm text-muted-foreground">
                          Re: {selectedConversation.gig_title}
                        </p>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex h-[400px] flex-col p-0">
                  <ScrollArea className="flex-1 p-4">
                    {msgLoading ? (
                      <div className="flex h-full items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-muted-foreground">
                        No messages yet. Start the conversation!
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {messages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`flex ${
                              msg.sender_id === user.id ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            <div
                              className={`max-w-[70%] rounded-lg px-4 py-2 ${
                                msg.sender_id === user.id
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted'
                              }`}
                            >
                              <p>{msg.content}</p>
                              <p
                                className={`mt-1 text-xs ${
                                  msg.sender_id === user.id
                                    ? 'text-primary-foreground/70'
                                    : 'text-muted-foreground'
                                }`}
                              >
                                {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                  
                  <form onSubmit={handleSendMessage} className="border-t p-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        disabled={sendMessage.isPending}
                      />
                      <Button type="submit" disabled={sendMessage.isPending || !newMessage.trim()}>
                        {sendMessage.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </>
            ) : (
              <CardContent className="flex h-[500px] items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <MessageCircle className="mx-auto mb-4 h-12 w-12" />
                  <p>Select a conversation to start messaging</p>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
