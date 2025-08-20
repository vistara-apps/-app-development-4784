import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, Image, X } from 'lucide-react'

const ImageUpload = ({ images, onImagesChange, maxFiles = 5 }) => {
  const onDrop = useCallback((acceptedFiles) => {
    const newImages = acceptedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: URL.createObjectURL(file),
      name: file.name
    }))
    
    onImagesChange([...images, ...newImages].slice(0, maxFiles))
  }, [images, onImagesChange, maxFiles])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxFiles: maxFiles - images.length,
    disabled: images.length >= maxFiles
  })

  const removeImage = (id) => {
    const updatedImages = images.filter(img => img.id !== id)
    onImagesChange(updatedImages)
    
    // Clean up preview URL
    const imageToRemove = images.find(img => img.id === id)
    if (imageToRemove && imageToRemove.preview) {
      URL.revokeObjectURL(imageToRemove.preview)
    }
  }

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      {images.length < maxFiles && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-primary bg-primary/5'
              : 'border-gray-300 hover:border-primary hover:bg-gray-50'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <div className="text-lg font-medium text-text-primary mb-2">
            {isDragActive ? 'Drop the images here' : 'Upload job site photos'}
          </div>
          <div className="text-sm text-text-secondary">
            Drag & drop images here, or click to select files
          </div>
          <div className="text-xs text-text-secondary mt-2">
            Supports JPEG, PNG, WebP (max {maxFiles} files)
          </div>
        </div>
      )}

      {/* Image Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((image) => (
            <div key={image.id} className="relative group">
              <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                <img
                  src={image.preview}
                  alt={image.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <button
                onClick={() => removeImage(image.id)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={16} />
              </button>
              <div className="mt-2 text-xs text-text-secondary truncate">
                {image.name}
              </div>
            </div>
          ))}
        </div>
      )}

      {images.length > 0 && (
        <div className="text-sm text-text-secondary">
          {images.length} of {maxFiles} images uploaded
        </div>
      )}
    </div>
  )
}

export default ImageUpload