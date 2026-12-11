package com.tienda.catalog;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class CatalogSeed implements CommandLineRunner {

    private final ProductoRepository repo;

    public CatalogSeed(ProductoRepository repo) {
        this.repo = repo;
    }

    @Override
    public void run(String... args) {
        if (repo.count() > 0) return;

        List<Producto> discos = List.of(
            crear("Hybrid Theory", "Linkin Park", 2000, "Rock", "CD", 12990, 12, "HybridTheory.jpg"),
            crear("Hybrid Theory (20th Anniversary)", "Linkin Park", 2020, "Rock", "Vinilo", 39990, 5, "HybridTheory20Year.jpg"),
            crear("Reanimation", "Linkin Park", 2002, "Rock", "CD", 12990, 3, "Reanimation.jpeg"),
            crear("Meteora", "Linkin Park", 2003, "Rock", "CD", 12990, 20, "Meteora.jpeg"),
            crear("Meteora (20th Anniversary)", "Linkin Park", 2023, "Rock", "Vinilo", 39990, 8, "Meteora20Year.jpg"),
            crear("Minutes to Midnight", "Linkin Park", 2007, "Rock", "CD", 12990, 15, "MinutesToMidnight.jpg"),
            crear("A Thousand Suns", "Linkin Park", 2010, "Rock", "Vinilo", 29990, 4, "AThousandSun.jpg"),
            crear("Living Things", "Linkin Park", 2012, "Rock", "CD", 12990, 10, "LivingThings.jpg"),
            crear("One More Light", "Linkin Park", 2017, "Rock", "Vinilo", 29990, 6, "OneMoreLight.jpeg"),
            crear("Papercuts", "Linkin Park", 2024, "Rock", "CD", 12990, 25, "Papercuts.jpeg"),
            crear("From Zero", "Linkin Park", 2024, "Rock", "Vinilo", 29990, 7, "FromZero.jpg"),
            crear("From Zero (Deluxe)", "Linkin Park", 2025, "Rock", "Vinilo", 39990, 2, "FromZeroDeluxe.jpg"),
            crear("Sounding the Seventh Trumpet", "Avenged Sevenfold", 2002, "Metal", "Cassette", 9990, 9, "SoundingTheSeven.jpg"),
            crear("Waking the Fallen", "Avenged Sevenfold", 2003, "Metal", "CD", 12990, 11, "WalkingTheFallen.jpeg"),
            crear("City of Evil", "Avenged Sevenfold", 2005, "Metal", "CD", 12990, 14, "CityOfEvil.jpeg"),
            crear("Avenged Sevenfold", "Avenged Sevenfold", 2007, "Metal", "CD", 12990, 5, "Av7.jpg"),
            crear("Diamonds in the Rough", "Avenged Sevenfold", 2020, "Metal", "Cassette", 9990, 18, "DiamondInTheRough.jpg"),
            crear("Nightmare", "Avenged Sevenfold", 2010, "Metal", "Vinilo", 29990, 6, "Nightmare.jpg"),
            crear("Hail to the King", "Avenged Sevenfold", 2013, "Metal", "Vinilo", 29990, 13, "HailToThrKing.jpeg"),
            crear("The Stage", "Avenged Sevenfold", 2016, "Metal", "Vinilo", 29990, 10, "TheStage.jpeg"),
            crear("The Stage (Deluxe)", "Avenged Sevenfold", 2017, "Metal", "Vinilo", 39990, 0, "TheStageDeluxe.jpeg"),
            crear("Life Is But a Dream...", "Avenged Sevenfold", 2023, "Metal", "Vinilo", 29990, 16, "LifeButIsADream.jpg")
        );

        repo.saveAll(discos);
    }

    private Producto crear(String titulo, String artista, int anio, String genero, String formato, int precio, int stock, String imagen) {
        Producto p = new Producto();
        p.setTitulo(titulo);
        p.setArtista(artista);
        p.setAnio(anio);
        p.setGenero(genero);
        p.setFormato(formato);
        p.setPrecio(precio);
        p.setStock(stock);
        p.setImagen(imagen);
        p.setActivo(true);
        return p;
    }
}