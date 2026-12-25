#include <stdbool.h>
#include <stdint.h>

#define CAPACITY 8

typedef struct {
    uint8_t data[CAPACITY];
    // Add the state you need here.
} Ring;

// Return false if the buffer is full.
bool push(Ring *r, uint8_t value) {
    // Your code here
    return false;
}

// Return false if empty. Otherwise store the oldest byte in *out.
bool pop(Ring *r, uint8_t *out) {
    // Your code here
    return false;
}
