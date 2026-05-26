package com.yalu.inventory.service;

import com.yalu.inventory.dto.StockUpdateRequest;
import com.yalu.inventory.model.InventoryItem;
import com.yalu.inventory.repository.InventoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryRepository inventoryRepository;

    public InventoryItem updateStock(StockUpdateRequest request) {
        InventoryItem item = inventoryRepository
            .findByProductId(request.getProductId())
            .orElseGet(() -> {
                InventoryItem newItem = new InventoryItem();
                newItem.setProductId(request.getProductId());
                newItem.setProductName(request.getProductName());
                newItem.setStock(0);
                return newItem;
            });

        if ("ADD".equalsIgnoreCase(request.getOperation())) {
            item.setStock(item.getStock() + request.getQuantity());
        } else if ("SUBTRACT".equalsIgnoreCase(request.getOperation())) {
            int newStock = item.getStock() - request.getQuantity();
            item.setStock(Math.max(0, newStock));
        }

        return inventoryRepository.save(item);
    }

    public Optional<InventoryItem> getByProductId(Long productId) {
        return inventoryRepository.findByProductId(productId);
    }

    public List<InventoryItem> getAll() {
        return inventoryRepository.findAll();
    }

    public List<InventoryItem> getLowStock() {
        return inventoryRepository.findLowStock();
    }
}