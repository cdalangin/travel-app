package com.travel.search;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;

import org.springframework.core.io.ClassPathResource;

import tools.jackson.databind.json.JsonMapper;

final class TestData {
    private static final JsonMapper MAPPER = JsonMapper.builder().build();

    private TestData() {}

    static <T> List<T> load(String file, Class<T> type) {
        try (InputStream in = new ClassPathResource("testdata/" + file).getInputStream()) {
            return MAPPER.readValue(in, MAPPER.getTypeFactory().constructCollectionType(List.class, type));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
