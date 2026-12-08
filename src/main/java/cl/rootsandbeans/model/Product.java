package cl.rootsandbeans.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "products")
@Getter
@Setter
public class Product{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Ingresa el nombre del producto.")
    @Size(max = 100, message = "El nombre admite hasta 100 caracteres.")
    private String name;

    @NotNull(message = "Ingresa el precio.")
    @Positive(message = "El precio debe ser mayor que cero.")
    private Integer price;

    private String image;
}
