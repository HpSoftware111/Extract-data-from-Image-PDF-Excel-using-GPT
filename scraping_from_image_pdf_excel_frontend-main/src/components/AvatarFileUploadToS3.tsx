import { useState, ChangeEvent, useRef, FC } from 'react';
import { Box, CircularProgress } from '@mui/material';
import Text from './Text';
import CloseIcon from '@mui/icons-material/Close'
import heic2any from 'heic2any';
import imageCompression from 'browser-image-compression';
interface ImageUploadProps {
  setSelectedFile: (file: File | null) => void,
  previewUrl: any,
  setPreviewUrl: (url: string | null) => void,
  width?: number,
  height?: number,
}

const AvatarFileUploadToS3: FC<ImageUploadProps> = (props) => {
  const { setSelectedFile, previewUrl, setPreviewUrl } = props;
  const fileInputTag = useRef<any>(null);
  const [imageLoading, setImageLoading] = useState<boolean>(true);

  const convertPngToJpeg = (file: any) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event: any) => {
        const img: any = document.createElement('img');
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx: any = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          canvas.toBlob((blob) => {
            if (blob) {
              resolve(new File([blob], file.name.replace(/\.[^/.]+$/, '.jpeg'), {
                type: 'image/jpeg',
              }));
            } else {
              reject(new Error('Conversion to JPEG failed.'));
            }
          }, 'image/jpeg');
        };
        img.onerror = (error: any) => reject(error);
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageLoading(true);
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
        setPreviewUrl(URL.createObjectURL(compressedFile));
        setSelectedFile(new File([compressedFile], file.name.replace(/\.[^/.]+$/, '.jpeg'), {
          type: 'image/jpeg',
        }));
      } catch (error) {
        console.error('Error compressing image:', error);
        return {
          url: URL.createObjectURL(imageFile),
          file: new File([imageFile], file.name.replace(/\.[^/.]+$/, '.jpeg'), {
            type: 'image/jpeg',
          }),
        };
      } finally {
        setImageLoading(false);
      }
    }
    if (fileInputTag.current) {
      fileInputTag.current.value = null;
    }
    event.target.value = '';
  };

  const openFileBrowser = () => {
    fileInputTag.current.click();
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    setSelectedFile(null);
  };

  const imageLoad = () => {
    setImageLoading(false);
  }


  return (
    <Box className="flex flex-col md:flex-row gap-8 md:items-center justify-center ">
      <input
        ref={fileInputTag}
        className='!hidden'
        type="file"
        onChange={handleFileChange}
      />

      {/* Show image preview before upload */}
      {previewUrl ? (
        <Box className="rounded-full shadow-xl flex flex-row items-center justify-center duration-200 cursor-pointer relative max-w-[100px] w-[100px] h-[100px] md:max-w-[250px] md:w-[250px] md:h-[250px]">
          <div style={{ display: imageLoading ? "flex" : "none" }}>
            <CircularProgress size={25} style={{ color: ' black' }} />
          </div>
          <img src={previewUrl} onLoad={imageLoad} alt="Preview" className='max-w-[100px] w-[100px] h-[100px] md:max-w-[250px] md:w-[250px] md:h-[250px] rounded-full' style={{ objectFit: 'cover', display: imageLoading ? "none" : "flex" }} />
          <Box className="absolute top-4 right-4 cursor-pointer bg-waterMarks rounded-md" onClick={handleRemove} >
            {!imageLoading && <CloseIcon />}
          </Box>
        </Box>
      ) : (
        <Box className="max-w-[100px] w-[100px] h-[100px] md:max-w-[250px] md:w-[250px] md:h-[250px] rounded-full shadow-xl flex flex-row items-center justify-center bg-gray-100 hover:bg-gray-150 duration-200 cursor-pointer" onClick={openFileBrowser}>
          <Box className="w-16 h-16 rounded-full bg-inherit flex flex-row items-center justify-center bg-gray-300">
            <Text title={"+"} classes={" text-[gray] !text-[35px] md:!text-[50px]"} />
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default AvatarFileUploadToS3;
