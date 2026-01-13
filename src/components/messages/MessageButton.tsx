import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { useSendMessage } from '@/hooks/useMessages';
import { MessageCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface MessageButtonProps {
  receiverId: string;
  receiverName: string;
  gigId?: string;
  gigTitle?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export function MessageButton({
  receiverId,
  receiverName,
  gigId,
  gigTitle,
  variant = 'outline',
  size = 'default',
}: MessageButtonProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const sendMessage = useSendMessage();

  if (!user || user.id === receiverId) return null;

  const handleSend = async () => {
    if (!message.trim()) return;

    await sendMessage.mutateAsync({
      receiverId,
      content: message.trim(),
      gigId,
    });

    toast({
      title: 'Message sent!',
      description: `Your message to ${receiverName} has been sent.`,
    });

    setMessage('');
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size} className="gap-2">
          <MessageCircle className="h-4 w-4" />
          {size !== 'icon' && 'Message'}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send Message to {receiverName}</DialogTitle>
          {gigTitle && (
            <DialogDescription>
              Regarding: {gigTitle}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="py-4">
          <Textarea
            placeholder="Write your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
          />
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSend} 
            disabled={sendMessage.isPending || !message.trim()}
          >
            {sendMessage.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <MessageCircle className="mr-2 h-4 w-4" />
                Send Message
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
