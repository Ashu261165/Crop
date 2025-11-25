import { useState, useEffect } from 'react';
import { Send, Inbox, Mail, Trash2, User, RefreshCw } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  sendMessage,
  getInboxMessages,
  getSentMessages,
  markMessageAsRead,
  deleteMessage,
  getUnreadCount,
  getMessageUsers,
  getAllMessages,
  type Message,
  type MessageUser,
  getCurrentUser,
} from '../utils/api';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';

export default function Messaging() {
  const [activeTab, setActiveTab] = useState('inbox');
  const [inboxMessages, setInboxMessages] = useState<Message[]>([]);
  const [sentMessages, setSentMessages] = useState<Message[]>([]);
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<MessageUser[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [showComposeDialog, setShowComposeDialog] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  
  // Compose form state
  const [recipientId, setRecipientId] = useState('');
  const [subject, setSubject] = useState('');
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);

  const currentUser = getCurrentUser();
  const isAdmin = currentUser?.role === 'admin';

  // Load data on mount
  useEffect(() => {
    loadMessages();
    loadUsers();
    loadUnreadCount();
  }, []);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const [inbox, sent] = await Promise.all([
        getInboxMessages(),
        getSentMessages(),
      ]);
      setInboxMessages(inbox);
      setSentMessages(sent);

      // Load all messages if admin
      if (isAdmin) {
        const all = await getAllMessages();
        setAllMessages(all);
      }
    } catch (error: any) {
      console.error('Error loading messages:', error);
      toast.error(error.message || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const userList = await getMessageUsers();
      setUsers(userList);
    } catch (error: any) {
      console.error('Error loading users:', error);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const count = await getUnreadCount();
      setUnreadCount(count);
    } catch (error: any) {
      console.error('Error loading unread count:', error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!recipientId || !subject.trim() || !messageText.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setSending(true);
      await sendMessage(recipientId, subject.trim(), messageText.trim());
      toast.success('Message sent successfully');
      
      // Reset form
      setRecipientId('');
      setSubject('');
      setMessageText('');
      setShowComposeDialog(false);
      
      // Reload messages
      loadMessages();
    } catch (error: any) {
      console.error('Error sending message:', error);
      toast.error(error.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleMessageClick = async (message: Message) => {
    setSelectedMessage(message);
    
    // Mark as read if it's an inbox message and unread
    if (!message.read && message.recipientId === currentUser?.id) {
      try {
        await markMessageAsRead(message.id);
        // Update local state
        setInboxMessages(prev => 
          prev.map(m => m.id === message.id ? { ...m, read: true } : m)
        );
        loadUnreadCount();
      } catch (error: any) {
        console.error('Error marking message as read:', error);
      }
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      await deleteMessage(messageId);
      toast.success('Message deleted');
      
      // Update local state
      setInboxMessages(prev => prev.filter(m => m.id !== messageId));
      setSentMessages(prev => prev.filter(m => m.id !== messageId));
      setAllMessages(prev => prev.filter(m => m.id !== messageId));
      setSelectedMessage(null);
      setDeleteConfirm(null);
      loadUnreadCount();
    } catch (error: any) {
      console.error('Error deleting message:', error);
      toast.error(error.message || 'Failed to delete message');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
  };

  const MessageList = ({ messages, type }: { messages: Message[]; type: 'inbox' | 'sent' | 'all' }) => {
    if (messages.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Mail className="h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-500">No messages</p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {messages.map((message) => {
          const isUnread = !message.read && message.recipientId === currentUser?.id;
          const displayName = type === 'sent' 
            ? message.recipientName 
            : message.senderName;
          const displayEmail = type === 'sent'
            ? message.recipientEmail
            : message.senderEmail;
          const displayRole = type === 'sent'
            ? message.recipientRole
            : message.senderRole;

          return (
            <div
              key={message.id}
              onClick={() => handleMessageClick(message)}
              className={`p-4 border rounded-lg cursor-pointer transition-colors hover:bg-gray-50 ${
                isUnread ? 'bg-blue-50 border-blue-200' : 'bg-white'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <User className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className={`truncate ${isUnread ? 'font-semibold' : 'font-medium'}`}>
                      {displayName}
                    </p>
                    <p className="text-sm text-gray-500 truncate">{displayEmail}</p>
                  </div>
                  <Badge variant="outline" className="flex-shrink-0">
                    {displayRole}
                  </Badge>
                </div>
                <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                  {formatDate(message.createdAt)}
                </span>
              </div>
              <p className={`text-sm mb-1 ${isUnread ? 'font-semibold' : ''}`}>
                {message.subject}
              </p>
              <p className="text-sm text-gray-600 truncate">
                {message.message}
              </p>
              {type === 'all' && (
                <div className="mt-2 flex gap-2 text-xs text-gray-500">
                  <span>From: {message.senderName}</span>
                  <span>•</span>
                  <span>To: {message.recipientName}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl mb-2">Messages</h1>
          <p className="text-gray-600">Send and receive messages from other users</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={loadMessages} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowComposeDialog(true)}>
            <Send className="h-4 w-4 mr-2" />
            Compose
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Messages List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="inbox" className="relative">
                    Inbox
                    {unreadCount > 0 && (
                      <Badge className="ml-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                        {unreadCount}
                      </Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="sent">Sent</TabsTrigger>
                  {isAdmin && <TabsTrigger value="all">All Messages</TabsTrigger>}
                </TabsList>
              </Tabs>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
              </div>
            ) : (
              <>
                {activeTab === 'inbox' && <MessageList messages={inboxMessages} type="inbox" />}
                {activeTab === 'sent' && <MessageList messages={sentMessages} type="sent" />}
                {activeTab === 'all' && isAdmin && <MessageList messages={allMessages} type="all" />}
              </>
            )}
          </CardContent>
        </Card>

        {/* Message Detail */}
        <Card>
          <CardHeader>
            <CardTitle>Message Detail</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedMessage ? (
              <div className="space-y-4">
                <div>
                  <Label className="text-sm text-gray-500">From</Label>
                  <div className="mt-1">
                    <p>{selectedMessage.senderName}</p>
                    <p className="text-sm text-gray-500">{selectedMessage.senderEmail}</p>
                    <Badge variant="outline" className="mt-1">
                      {selectedMessage.senderRole}
                    </Badge>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label className="text-sm text-gray-500">To</Label>
                  <div className="mt-1">
                    <p>{selectedMessage.recipientName}</p>
                    <p className="text-sm text-gray-500">{selectedMessage.recipientEmail}</p>
                    <Badge variant="outline" className="mt-1">
                      {selectedMessage.recipientRole}
                    </Badge>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label className="text-sm text-gray-500">Subject</Label>
                  <p className="mt-1">{selectedMessage.subject}</p>
                </div>

                <Separator />

                <div>
                  <Label className="text-sm text-gray-500">Message</Label>
                  <p className="mt-1 whitespace-pre-wrap">{selectedMessage.message}</p>
                </div>

                <Separator />

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{formatDate(selectedMessage.createdAt)}</span>
                  {selectedMessage.read && selectedMessage.readAt && (
                    <span>Read {formatDate(selectedMessage.readAt)}</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setRecipientId(selectedMessage.senderId);
                      setSubject(`Re: ${selectedMessage.subject}`);
                      setShowComposeDialog(true);
                    }}
                  >
                    Reply
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteConfirm(selectedMessage.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Inbox className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500">Select a message to view</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Compose Dialog */}
      <Dialog open={showComposeDialog} onOpenChange={setShowComposeDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Compose Message</DialogTitle>
            <DialogDescription>Send a message to another user</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSendMessage} className="space-y-4">
            <div>
              <Label htmlFor="recipient">Recipient *</Label>
              <Select value={recipientId} onValueChange={setRecipientId} required>
                <SelectTrigger id="recipient">
                  <SelectValue placeholder="Select recipient" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.fullName} ({user.email}) - {user.role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="subject">Subject *</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Enter subject"
                required
              />
            </div>

            <div>
              <Label htmlFor="message">Message *</Label>
              <Textarea
                id="message"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Type your message here..."
                rows={6}
                required
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowComposeDialog(false)}
                disabled={sending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={sending}>
                <Send className="h-4 w-4 mr-2" />
                {sending ? 'Sending...' : 'Send Message'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Message</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this message? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm && handleDeleteMessage(deleteConfirm)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
