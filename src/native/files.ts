import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

/**
 * Android WebView ignores <a download>, so the app writes the file to its cache
 * and opens the system share sheet (save to Files, Drive, email, calendar…).
 */
export async function nativeShareTextFile(filename: string, text: string) {
  const { uri } = await Filesystem.writeFile({ path: filename, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
  try {
    await Share.share({ title: filename, files: [uri], dialogTitle: filename });
  } catch {
    // Closing the share sheet without choosing a target is not an error.
  }
}
