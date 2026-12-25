
// HardFault practice checks. Compile the combined file as C11.
#line 1 "checks.c"
#include <stdio.h>
#define CHECK(expr, message) do { if (!(expr)) { puts("Failed: " message); return 1; } } while (0)
int main(void) {
    Ring r = {0};
    uint8_t out = 99;
    CHECK(!pop(&r, &out) && out == 99, "Reading an empty buffer should return false and leave the output unchanged.");
    for (int i = 0; i < 8; ++i) {
        if (!push(&r, (uint8_t)i)) {
            printf("Failed: push returned false on byte %d of 8. There should still be room.\n", i + 1);
            return 1;
        }
    }
    CHECK(!push(&r, 44), "The buffer accepted a ninth byte when it was full.");
    for (int i = 0; i < 3; ++i) CHECK(pop(&r, &out) && out == i, "The first three reads should return 0, 1 and 2 in order.");
    for (int i = 8; i < 11; ++i) CHECK(push(&r, (uint8_t)i), "After three reads there should be room for three more bytes.");
    for (int i = 3; i < 11; ++i) CHECK(pop(&r, &out) && out == i, "After wraparound, reads should return 3 through 10 in order.");
    CHECK(!pop(&r, &out) && out == 10, "After the last byte, pop should return false and leave the output unchanged.");
    for (int i = 0; i < 260; ++i) {
        CHECK(push(&r, (uint8_t)i), "A write failed when reusing an empty buffer.");
        CHECK(pop(&r, &out) && out == (uint8_t)i, "Repeated writes and reads should return the same byte each time.");
    }
    puts("Passed: empty, full, FIFO order, wraparound and repeated reuse");
    return 0;
}
