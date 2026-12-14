// Vernier caliper and micrometer readings in C++, the same modes and formulas as lib.js.
#include <cmath>
#include <cstddef>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>

namespace {

constexpr double EPSILON = 1e-9;

struct InputError : std::runtime_error {
    explicit InputError(const std::string& code) : std::runtime_error(code) {}
};

bool allowedDivisions(double divisions) {
    return divisions == 10 || divisions == 20 || divisions == 50;
}

double leastCount(double divisions) {
    if (!allowedDivisions(divisions)) throw InputError("BAD_DIVISIONS");
    return 1 / divisions;
}

std::vector<double> vernier(double mainMm, double division, double divisions, double zeroError) {
    const double count = leastCount(divisions);
    if (mainMm < 0 || division < 0 || division > divisions) throw InputError("INVALID_INPUT");
    const double vernierPart = division * count;
    const double raw = mainMm + vernierPart;
    return {count, vernierPart, raw, raw - zeroError};
}

std::vector<double> micrometer(double sleeveMm, double thimble, double zeroError) {
    if (sleeveMm < 0 || thimble < 0 || thimble > 50) throw InputError("INVALID_INPUT");
    const double thimblePart = thimble * 0.01;
    const double raw = sleeveMm + thimblePart;
    return {thimblePart, raw, raw - zeroError};
}

std::vector<double> fromValue(double valueMm, double divisions) {
    const double count = leastCount(divisions);
    if (valueMm < 0) throw InputError("INVALID_INPUT");
    double main = std::floor(valueMm + EPSILON);
    double division = std::round((valueMm - main) / count);
    if (division >= divisions) {
        main += 1;
        division = 0;
    }
    return {main, division, main + division * count};
}

std::vector<double> zeroErrorInfo(double readingAtZero, double divisions) {
    const double count = leastCount(divisions);
    return {-readingAtZero, std::round(readingAtZero / count)};
}

std::vector<double> calculate(const std::string& mode, const std::vector<double>& values) {
    if (mode == "vernier") {
        if (values.size() != 4) throw InputError("INVALID_INPUT");
        return vernier(values[0], values[1], values[2], values[3]);
    }
    if (mode == "micro") {
        if (values.size() != 3) throw InputError("INVALID_INPUT");
        return micrometer(values[0], values[1], values[2]);
    }
    if (mode == "fromvalue") {
        if (values.size() != 2) throw InputError("INVALID_INPUT");
        return fromValue(values[0], values[1]);
    }
    if (mode == "zero") {
        if (values.size() != 2) throw InputError("INVALID_INPUT");
        return zeroErrorInfo(values[0], values[1]);
    }
    throw InputError("UNKNOWN_MODE");
}

}  // namespace

int main() {
    std::cout << std::setprecision(17);
    std::string line;
    while (std::getline(std::cin, line)) {
        std::istringstream stream(line);
        std::string mode;
        if (!(stream >> mode)) continue;
        std::vector<double> values;
        std::string token;
        bool bad = false;
        while (stream >> token) {
            try {
                std::size_t used = 0;
                const double value = std::stod(token, &used);
                if (used != token.size()) bad = true;
                values.push_back(value);
            } catch (const std::exception&) {
                bad = true;
                values.push_back(std::nan(""));
            }
        }
        try {
            if (bad) throw InputError("INVALID_INPUT");
            for (double value : values) {
                if (!std::isfinite(value)) throw InputError("INVALID_INPUT");
            }
            const std::vector<double> out = calculate(mode, values);
            std::cout << "OK";
            for (double value : out) std::cout << ' ' << value;
            std::cout << '\n';
        } catch (const InputError& error) {
            std::cout << "ERROR " << error.what() << '\n';
        }
    }
    return 0;
}
