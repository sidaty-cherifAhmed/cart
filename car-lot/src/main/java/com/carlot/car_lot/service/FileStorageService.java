package com.carlot.car_lot.service;

import com.carlot.car_lot.exception.BadRequestException;
import com.carlot.car_lot.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;

/**
 * Saves and deletes uploaded image files on disk, in two separate folders:
 * - public folder: car photos, served to anyone at /uploads/** (see WebConfig);
 * - private folder: sensitive documents (ID, license), never served directly; only through an endpoint that checks login.
 */
@Service
public class FileStorageService {

    /** Public URL prefix; the files are served from here (wired up in WebConfig). */
    public static final String URL_PREFIX = "/uploads/";

    /** Allowed content types and the extension used for each. */
    private static final Map<String, String> ALLOWED_TYPES = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp");

    private final Path publicRoot;
    private final Path privateRoot;

    public FileStorageService(@Value("${app.upload.dir}") String publicDir,
                              @Value("${app.upload.private-dir}") String privateDir) {
        this.publicRoot = Path.of(publicDir).toAbsolutePath().normalize();
        this.privateRoot = Path.of(privateDir).toAbsolutePath().normalize();
    }

    /** Saves a public image (car photo); returns its public URL. */
    public String store(MultipartFile file) {
        return URL_PREFIX + saveTo(publicRoot, file);
    }

    /** Saves a private image (customer document); returns only the stored file name, never a URL. */
    public String storePrivate(MultipartFile file) {
        return saveTo(privateRoot, file);
    }

    /** Opens a private file for reading; throws 404 if it does not exist or the name tries to leave the folder. */
    public Resource loadPrivate(String filename) {
        Path target = privateRoot.resolve(filename).normalize();
        if (!target.startsWith(privateRoot) || !Files.isRegularFile(target)) {
            throw new ResourceNotFoundException("File not found");
        }
        return new FileSystemResource(target);
    }

    /** The image type to send to the browser, decided from the extension we ourselves chose when saving. */
    public MediaType mediaTypeOf(String filename) {
        if (filename.endsWith(".jpg")) {
            return MediaType.IMAGE_JPEG;
        }
        if (filename.endsWith(".png")) {
            return MediaType.IMAGE_PNG;
        }
        if (filename.endsWith(".webp")) {
            return MediaType.parseMediaType("image/webp");
        }
        return MediaType.APPLICATION_OCTET_STREAM;
    }

    /** Deletes the public file behind a URL returned by store(). Silently ignores a missing file. */
    public void delete(String url) {
        if (url == null || !url.startsWith(URL_PREFIX)) {
            return;
        }
        deleteFrom(publicRoot, url.substring(URL_PREFIX.length()));
    }

    /** Deletes a private file by the name returned by storePrivate(). Silently ignores a missing file. */
    public void deletePrivate(String filename) {
        if (filename == null) {
            return;
        }
        deleteFrom(privateRoot, filename);
    }

    /** Validates the image and saves it under a random name inside the given folder; returns the file name. */
    private String saveTo(Path folder, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File is required");
        }

        String extension = ALLOWED_TYPES.get(file.getContentType());
        if (extension == null) {
            throw new BadRequestException("Only JPG, PNG and WEBP images are allowed");
        }

        try {
            // The content type comes from the client and can be faked, so check the real file signature too.
            if (!matchesSignature(file.getInputStream().readNBytes(12), extension)) {
                throw new BadRequestException("File content does not match an image of type " + extension);
            }

            // The name is random and the extension comes from our own map, never from the uploaded name.
            String filename = UUID.randomUUID() + "." + extension;
            Files.createDirectories(folder);
            file.transferTo(folder.resolve(filename));
            return filename;
        } catch (IOException e) {
            throw new UncheckedIOException("Could not save the file", e);
        }
    }

    private void deleteFrom(Path folder, String filename) {
        Path target = folder.resolve(filename).normalize();
        if (!target.startsWith(folder)) {
            return;   // never delete outside the upload folder
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException e) {
            throw new UncheckedIOException("Could not delete the file", e);
        }
    }

    /** Checks the first bytes of the file ("magic numbers") against the claimed type. */
    private boolean matchesSignature(byte[] h, String extension) {
        return switch (extension) {
            case "jpg" -> h.length >= 3 && (h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8 && (h[2] & 0xFF) == 0xFF;
            case "png" -> h.length >= 4 && (h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G';
            case "webp" -> h.length >= 12 && h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F'
                    && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P';
            default -> false;
        };
    }
}
