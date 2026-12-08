package cl.rootsandbeans.repository;

import cl.rootsandbeans.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long>{
}
