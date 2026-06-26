CXX      = g++
CXXFLAGS = -std=c++17 -Wall -Wextra -O2
TARGET   = library_system
SRC      = library.cpp

all: $(TARGET)

$(TARGET): $(SRC)
	$(CXX) $(CXXFLAGS) -o $(TARGET) $(SRC)
	@echo "Build successful! Run with: ./$(TARGET)"

clean:
	rm -f $(TARGET)
	rm -rf data/

run: $(TARGET)
	./$(TARGET)

.PHONY: all clean run
