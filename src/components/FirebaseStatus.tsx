import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { testFirebaseConnection } from '../utils/firebaseTest';
import { isFirebaseConfigured } from '../firebase/config';

const FirebaseStatus = () => {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Testing connection...');

  useEffect(() => {
    const checkConnection = async () => {
      try {
        await testFirebaseConnection();
        setStatus('success');
        setMessage('Firebase is connected and ready!');
      } catch (error: any) {
        setStatus('error');
        setMessage(error.message || 'Failed to connect to Firebase');
      }
    };

    checkConnection();
  }, []);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {status === 'loading' && <Loader2 className="w-5 h-5 animate-spin" />}
          {status === 'success' && <CheckCircle className="w-5 h-5 text-green-600" />}
          {status === 'error' && <XCircle className="w-5 h-5 text-red-600" />}
          Firebase Connection Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant={status === 'error' ? 'destructive' : 'default'}>
          <AlertDescription>{message}</AlertDescription>
        </Alert>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Configuration:</span>
            <span className={isFirebaseConfigured ? 'text-green-600' : 'text-red-600'}>
              {isFirebaseConfigured ? '✅ Configured' : '❌ Not Configured'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Project ID:</span>
            <span className="font-mono text-xs">
              {import.meta.env.VITE_FIREBASE_PROJECT_ID || 'Not set'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Auth Domain:</span>
            <span className="font-mono text-xs">
              {import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'Not set'}
            </span>
          </div>
        </div>

        {!isFirebaseConfigured && (
          <div className="text-xs text-muted-foreground">
            Please check your .env file and ensure all Firebase credentials are set.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FirebaseStatus;
