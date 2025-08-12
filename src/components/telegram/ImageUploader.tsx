import { useState, useRef, ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageIcon, Upload, X } from 'lucide-react';

interface ImageUploaderProps {
  chatId: string;
  onUploadComplete?: () => void;
  fetchUrl: string;
}

export function ImageUploader({ chatId, onUploadComplete ,fetchUrl}: ImageUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [caption, setCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      const newFiles = Array.from(e.dataTransfer.files);
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    
    setIsUploading(true);
    const formData = new FormData();
    formData.append('chatId', chatId);
    if (caption) {
      formData.append('caption', caption);
    }
    
    files.forEach((file) => {
      formData.append('photos', file);
    });

    try { 
      const response = await fetch(fetchUrl, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      
      if (response.ok) {
        alert('عکس‌ها با موفقیت ارسال شدند!');
        setFiles([]);
        setCaption('');
        if (onUploadComplete) onUploadComplete();
      } else {
        throw new Error(result.error || 'خطا در ارسال عکس‌ها');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      alert(`خطا: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>ارسال عکس به کانال</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">متن همراه عکس (اختیاری)</label>
            <Input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="متن توضیحی برای عکس‌ها"
            />
          </div>

          <div
            className="border-2 border-dashed rounded-lg p-6 text-center"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <div className="flex flex-col items-center justify-center space-y-2">
              <Upload className="h-10 w-10 text-muted-foreground" />
              <div className="text-sm text-muted-foreground">
                <label
                  htmlFor="file-upload"
                  className="relative cursor-pointer rounded-md font-medium text-primary hover:text-primary/80"
                >
                  <span>آپلود عکس‌ها</span>
                  <input
                    id="file-upload"
                    name="file-upload"
                    type="file"
                    className="sr-only"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    ref={fileInputRef}
                  />
                </label>
                <p className="pl-1">یا با کشیدن و رها کردن</p>
              </div>
              <p className="text-xs text-muted-foreground">
                حداکثر 10 فایل (JPG, PNG, GIF)
              </p>
            </div>
          </div>

          {files.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-medium mb-2">عکس‌های انتخاب شده:</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {files.map((file, index) => (
                  <div key={index} className="relative group">
                    <div className="aspect-square overflow-hidden rounded-md border">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <Button
              onClick={handleUpload}
              disabled={files.length === 0 || isUploading}
              className="mt-4"
            >
              {isUploading ? 'در حال آپلود...' : `ارسال ${files.length} عکس`}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
