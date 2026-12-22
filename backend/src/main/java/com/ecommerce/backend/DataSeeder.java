package com.ecommerce.backend;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.ecommerce.backend.entity.Product;
import com.ecommerce.backend.repository.ProductRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;

    @Override
    public void run(String... args) {
        Map<String, Product> existingByName = new HashMap<>();
        for (Product existing : productRepository.findAll()) {
            existingByName.put(existing.getName(), existing);
        }

        List<Product> hardwareList = List.of(
                new Product(null, "AMD Ryzen 5 7600X",
                        "AM5 socket | 6 cores, 12 threads | 5.3 GHz boost | 105W TDP",
                        8999.0, 12, "CPU", "/images/amd-ryzen-5-7600x.jpg"),
                new Product(null, "Intel Core i5-14600K",
                        "LGA1700 socket | 14 cores, 20 threads | 5.3 GHz boost | DDR4/DDR5 support",
                        12499.0, 8, "CPU", "/images/intel-core-i5-14600k.jpg"),
                new Product(null, "NVIDIA GeForce RTX 4070 Super 12GB",
                        "GDDR6X 192-bit | DLSS 3.5 | Ray tracing | Recommended PSU: 650W",
                        29999.0, 5, "GPU", "/images/rtx-4070-super.jpg"),
                new Product(null, "AMD Radeon RX 7800 XT 16GB",
                        "GDDR6 256-bit | FSR 3 | Great for 1440p gaming | Recommended PSU: 700W",
                        23499.0, 0, "GPU", "/images/rx-7800-xt.jpg"),
                new Product(null, "Corsair Vengeance 32GB (2x16GB) DDR5",
                        "6000 MHz | CL30 | Dual channel | AMD EXPO and Intel XMP support",
                        4899.0, 20, "RAM", "/images/corsair-vengeance-32gb-ddr5.jpg"),
                new Product(null, "ASUS TUF Gaming B650-PLUS WiFi",
                        "AM5 socket | ATX | DDR5 | PCIe 5.0 M.2 | WiFi 6 + 2.5G LAN",
                        8499.0, 7, "Motherboard", "/images/asus-tuf-b650-plus.jpg"),
                new Product(null, "Samsung 990 PRO 1TB NVMe M.2 SSD",
                        "PCIe 4.0 x4 | 7450 MB/s read | 6900 MB/s write",
                        4299.0, 18, "SSD", "/images/samsung-990-pro-1tb.jpg"),
                new Product(null, "Corsair RM750e 750W 80+ Gold",
                        "Fully modular power supply | ATX 3.0 and PCIe 5.0 (12VHPWR) ready",
                        4799.0, 10, "PSU", "/images/corsair-rm750e.jpg"),
                new Product(null, "NZXT H6 Flow ATX Mid-Tower",
                        "Dual-chamber case | Tempered glass | High airflow | 3x 120mm fans included",
                        5199.0, 6, "Case", "/images/nzxt-h6-flow.jpg"),
                new Product(null, "Thermalright Peerless Assassin 120 SE",
                        "Dual-tower air cooler | 6 heat pipes | AM5 and LGA1700 compatible",
                        1899.0, 15, "Cooler", "/images/peerless-assassin-120-se.jpg")
        );

        // New products are added. Products that already exist (same name) get the
        // English description and category (and an image path if they have none), but keep their stock and price.
        for (Product product : hardwareList) {
            Product current = existingByName.get(product.getName());
            if (current == null) {
                productRepository.save(product);
            } else {
                current.setDescription(product.getDescription());
                current.setCategory(product.getCategory());
                if (current.getImageUrl() == null || current.getImageUrl().isBlank()) {
                    current.setImageUrl(product.getImageUrl());
                }
                productRepository.save(current);
            }
        }
    }
}
