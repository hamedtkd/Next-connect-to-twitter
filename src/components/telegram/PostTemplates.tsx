'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Plus, Save, Trash2, Edit } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';

type Template = {
  id: string;
  name: string;
  content: string;
};

interface PostTemplatesProps {
  onSelectTemplate: (content: string) => void;
}

export function PostTemplates({ onSelectTemplate }: PostTemplatesProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [templateName, setTemplateName] = useState('');
  const [templateContent, setTemplateContent] = useState('');

  // Load templates from localStorage on component mount
  useEffect(() => {
    const savedTemplates = localStorage.getItem('telegramPostTemplates');
    if (savedTemplates) {
      setTemplates(JSON.parse(savedTemplates));
    }
  }, []);

  // Save templates to localStorage whenever they change
  useEffect(() => {
    if (templates.length > 0) {
      localStorage.setItem('telegramPostTemplates', JSON.stringify(templates));
    }
  }, [templates]);

  const handleAddTemplate = () => {
    setEditingTemplate(null);
    setTemplateName('');
    setTemplateContent('');
    setIsDialogOpen(true);
  };

  const handleEditTemplate = (template: Template) => {
    setEditingTemplate(template);
    setTemplateName(template.name);
    setTemplateContent(template.content);
    setIsDialogOpen(true);
  };

  const handleSaveTemplate = () => {
    if (!templateName.trim() || !templateContent.trim()) return;

    if (editingTemplate) {
      // Update existing template
      setTemplates(templates.map(t => 
        t.id === editingTemplate.id 
          ? { ...t, name: templateName, content: templateContent }
          : t
      ));
    } else {
      // Add new template
      const newTemplate = {
        id: Date.now().toString(),
        name: templateName,
        content: templateContent
      };
      setTemplates([...templates, newTemplate]);
    }
    
    setIsDialogOpen(false);
  };

  const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('آیا از حذف این قالب مطمئن هستید؟')) {
      setTemplates(templates.filter(t => t.id !== id));
    }
  };

  const handleUseTemplate = (content: string) => {
    onSelectTemplate(content);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg">قالب‌های ذخیره شده</CardTitle>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleAddTemplate}
          className="gap-1"
        >
          <Plus className="h-4 w-4" />
          افزودن قالب
        </Button>
      </CardHeader>
      <CardContent>
        {templates.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <p>قالب ذخیره‌شده‌ای وجود ندارد.</p>
            <Button 
              variant="link" 
              className="mt-2"
              onClick={handleAddTemplate}
            >
              ساخت قالب جدید
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {templates.map(template => (
              <div 
                key={template.id} 
                className="p-3 border rounded-md hover:bg-muted/50 cursor-pointer group relative"
                onClick={() => handleUseTemplate(template.content)}
              >
                <div className="flex justify-between items-start">
                  <h4 className="font-medium">{template.name}</h4>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditTemplate(template);
                      }}
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 text-destructive hover:text-destructive"
                      onClick={(e) => handleDeleteTemplate(template.id, e)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {template.content}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Template Editor Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {editingTemplate ? 'ویرایش قالب' : 'ایجاد قالب جدید'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label htmlFor="template-name" className="block text-sm font-medium mb-1">
                  نام قالب
                </label>
                <Input
                  id="template-name"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="مثلا: اطلاعیه عمومی"
                />
              </div>
              <div>
                <label htmlFor="template-content" className="block text-sm font-medium mb-1">
                  محتوای قالب
                </label>
                <Textarea
                  id="template-content"
                  value={templateContent}
                  onChange={(e) => setTemplateContent(e.target.value)}
                  placeholder="متن قالب را اینجا وارد کنید..."
                  className="min-h-[150px]"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setIsDialogOpen(false)}
              >
                انصراف
              </Button>
              <Button 
                type="button" 
                onClick={handleSaveTemplate}
                disabled={!templateName.trim() || !templateContent.trim()}
              >
                <Save className="ml-2 h-4 w-4" />
                ذخیره قالب
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
