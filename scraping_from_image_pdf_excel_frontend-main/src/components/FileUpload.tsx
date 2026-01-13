import { useState, ChangeEvent, useRef, FC } from 'react';
import Button from '@mui/material/Button';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

import { CircularProgress } from '@mui/material';
import heic2any from 'heic2any';
import imageCompression from 'browser-image-compression';
import { convertPngToJpeg } from '../utils/helpers/imageHelper';
interface ImageUploadProps {
  setNewPreviewUrl: (url: string | null) => void,
}

const FileUpload: FC<ImageUploadProps> = (props) => {

  const { setNewPreviewUrl } = props;
  const fileInputTag = useRef<any>(null);

  const [loading, setLoading] = useState<boolean>(false);

  const handleUpload = async (file: File | null) => {
    if (!file) {
      return;
    }

    const fileName = `${Date.now()}-${file.name}`; 
    const params = {
      Bucket: import.meta.env.VITE_AWS_S3_BUCKET_NAME,
      Key: fileName, 
      Body: file,
      ContentType: file.type,
    };

    try {
      
      const uploadedUrl = `https://${params.Bucket}.s3.${import.meta.env.VITE_AWS_REGION}.amazonaws.com/${fileName}`;
      return uploadedUrl
    } catch (err) {
      console.error('Error uploading image:', err);
      return null;
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setLoading(true);
      let imageFile: any = file;
      
      if (file.type === 'image/heic' || file.type === 'image/heif') {
        try {
          const convertedBlob: any = await heic2any({
            blob: file,
            toType: 'image/jpeg',
          });
          imageFile = new File([convertedBlob], file.name.replace(/\.[^/.]+$/, '.jpeg'), {
            type: 'image/jpeg',
          });
        } catch (error) {
          console.error('Error converting HEIC to JPEG:', error);
        }
      }

      
      if (file.type === 'image/png') {
        try {
          imageFile = await convertPngToJpeg(file);
        } catch (error) {
          console.error('Error converting PNG to JPEG:', error);
        }
      }

      
      const options = {
        maxSizeMB: 1, 
        maxWidthOrHeight: 1024, 
        useWebWorker: true,
      };

      try {
        const compressedFile = await imageCompression(imageFile, options);
        const seletedFile = new File([compressedFile], file.name.replace(/\.[^/.]+$/, '.jpeg'), {
          type: 'image/jpeg',
        });
        const url = await handleUpload(seletedFile);
        if (url) {
          setNewPreviewUrl(url);
        }

        
        
        
        
      } catch (error) {
        console.error('Error compressing image:', error);
        return {
          url: URL.createObjectURL(imageFile),
          file: new File([imageFile], file.name.replace(/\.[^/.]+$/, '.jpeg'), {
            type: 'image/jpeg',
          }),
        };
      } finally {
        setLoading(false);
      }
    }
    if (fileInputTag.current) {
      fileInputTag.current.value = null;
    }
    event.target.value = '';
  };

  return (
    <Button
      component="label"
      role={undefined}
      variant="contained"
      tabIndex={-1}
      className='!min-w-[180px]'
      startIcon={<CloudUploadIcon />}
    >
      {loading ? <CircularProgress size={16} style={{ color: ' black', marginLeft: 2 }} /> : 'Upload'}
      <input
        ref={fileInputTag}
        className='!hidden'
        type="file"
        onChange={handleFileChange}
      />
    </Button>
  );
}

export default FileUpload;