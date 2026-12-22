import { useState } from 'react';
import { Box } from '@mui/material';
import CategoryIcon from './CategoryIcon';

// Shows the product image, or the category icon if there is none (or it fails to load).
export default function ProductImage({ product, height = 130, iconSize = 48 }) {
  const [failed, setFailed] = useState(false);
  const hasImage = Boolean(product.imageUrl) && !failed;

  return (
    <Box
      sx={{
        height,
        bgcolor: '#f7f3ec',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {hasImage ? (
        <Box
          component="img"
          src={product.imageUrl}
          alt={product.name}
          onError={() => setFailed(true)}
          sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
        />
      ) : (
        <CategoryIcon category={product.category} size={iconSize} />
      )}
    </Box>
  );
}
