package cl.rootsandbeans.service;

import cl.rootsandbeans.model.Product;
import cl.rootsandbeans.repository.ProductRepository;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ProductService{
    private static final Path UPLOADS = Path.of("uploads");
    private static final Map<String, String> IMAGE_TYPES = Map.of("image/jpeg", ".jpg", "image/png", ".png", "image/webp", ".webp", "image/avif", ".avif", "image/gif", ".gif");
    private final ProductRepository repository;

    public List<Product> findAll(){
        return repository.findAll(Sort.by("id"));
    }

    public Product save(Long id, Product product, MultipartFile image){
        Product previous = id == null ? null : repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El producto ya no existe."));
        product.setImage(previous == null ? null : previous.getImage());
        if (image != null && !image.isEmpty()){
            String extension = image.getContentType() == null ? null : IMAGE_TYPES.get(image.getContentType());
            if (extension == null){
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecciona una imagen JPG, PNG, WebP, AVIF o GIF.");
            }
            String filename = UUID.randomUUID() + extension;
            try{
                Files.createDirectories(UPLOADS);
                image.transferTo(UPLOADS.resolve(filename).toAbsolutePath());
            } catch (IOException exception){
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudo guardar la imagen.", exception);
            }
            product.setImage("/uploads/" + filename);
        }
        if (product.getImage() == null){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecciona una imagen para el producto.");
        }
        product.setId(id);
        product.setName(product.getName().trim());
        Product saved = repository.save(product);
        if (previous != null && !previous.getImage().equals(saved.getImage())){
            deleteImage(previous.getImage());
        }
        return saved;
    }

    public void delete(Long id){
        Product product = repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El producto ya no existe."));
        repository.delete(product);
        deleteImage(product.getImage());
    }

    private void deleteImage(String image){
        if (!image.startsWith("/uploads/")){
            return;
        }
        try{
            Files.deleteIfExists(UPLOADS.resolve(Path.of(image).getFileName()));
        } catch (IOException exception){
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudo eliminar la imagen anterior.", exception);
        }
    }
}
