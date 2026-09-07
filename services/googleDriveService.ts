import { supabase } from '../utils/supabase';

let cachedAccessToken: string | null = null;

export const getCachedToken = () => cachedAccessToken;

export const connectGoogleDrive = async (): Promise<string> => {
  if (cachedAccessToken) return cachedAccessToken;
  
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        scopes: 'https://www.googleapis.com/auth/drive.file',
        redirectTo: window.location.origin
      }
    });
    if (error) throw error;
    
    // Retrieve provider token if available
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData?.session?.provider_token;
    if (token) {
      cachedAccessToken = token;
      return cachedAccessToken;
    }
    return 'active_session';
  } catch (error: any) {
    console.error('Error signing into Google Drive:', error);
    throw error;
  }
};

export const disconnectGoogleDrive = async () => {
  cachedAccessToken = null;
  await supabase.auth.signOut();
};

export const uploadDraftToDrive = async (title: string, content: string, token: string): Promise<{ id: string; name: string; webViewLink?: string }> => {
  const boundary = 'ca_drive_boundary_9922';
  const delimiter = `\r\n--${boundary}\r\n`;
  const close_delim = `\r\n--${boundary}--`;

  // Safe filename
  const safeTitle = title.replace(/[^\w\s-]/g, '').trim() || 'Untitled_Advisory';

  const metadata = {
    name: `${safeTitle}.md`,
    mimeType: 'text/markdown'
  };

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: text/markdown\r\n\r\n' +
    content +
    close_delim;

  // We request fields=id,name,webViewLink in response to show a success link to the user
  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`
    },
    body: multipartRequestBody
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google Drive upload failed: ${response.status} - ${errText}`);
  }

  return await response.json();
};
