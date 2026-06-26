#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include <iomanip>
#include <algorithm>
#include <ctime>
#include <limits>

#ifdef _WIN32
#include <windows.h>
#endif

using namespace std;

// ─────────────────────────────────────────
//  DATA FILES
// ─────────────────────────────────────────
const string BOOKS_FILE    = "data/books.txt";
const string MEMBERS_FILE  = "data/members.txt";
const string BORROW_FILE   = "data/borrow_records.txt";
const string COUNTER_FILE  = "data/counters.txt";

// ─────────────────────────────────────────
//  STRUCTS
// ─────────────────────────────────────────
struct Book {
    int    id;
    string title;
    string author;
    string isbn;
    string genre;
    int    year;
    int    totalCopies;
    int    availableCopies;
};

struct Member {
    int    id;
    string name;
    string email;
    string phone;
    string address;
    string joinDate;
    bool   isActive;
};

struct BorrowRecord {
    int    id;
    int    bookId;
    int    memberId;
    string borrowDate;
    string dueDate;
    string returnDate;   // empty = not returned
    double fine;
    bool   isReturned;
};

// ─────────────────────────────────────────
//  GLOBAL ID COUNTERS
// ─────────────────────────────────────────
int nextBookId   = 1;
int nextMemberId = 1;
int nextBorrowId = 1;

// ─────────────────────────────────────────
//  UTILITY HELPERS
// ─────────────────────────────────────────
string currentDate() {
    time_t now = time(nullptr);
    tm* t = localtime(&now);
    char buf[11];
    strftime(buf, sizeof(buf), "%Y-%m-%d", t);
    return string(buf);
}

string addDays(const string& dateStr, int days) {
    tm t = {};
    int y=0, m=0, d=0;
    sscanf(dateStr.c_str(), "%d-%d-%d", &y, &m, &d);
    t.tm_year = y - 1900; t.tm_mon = m - 1; t.tm_mday = d;
    t.tm_mday += days;
    mktime(&t);
    char buf[11];
    strftime(buf, sizeof(buf), "%Y-%m-%d", &t);
    return string(buf);
}

int daysBetween(const string& from, const string& to) {
    tm t1 = {}, t2 = {};
    int y=0, m=0, d=0;
    sscanf(from.c_str(), "%d-%d-%d", &y, &m, &d);
    t1.tm_year = y - 1900; t1.tm_mon = m - 1; t1.tm_mday = d;
    sscanf(to.c_str(), "%d-%d-%d", &y, &m, &d);
    t2.tm_year = y - 1900; t2.tm_mon = m - 1; t2.tm_mday = d;
    time_t tt1 = mktime(&t1);
    time_t tt2 = mktime(&t2);
    return (int)difftime(tt2, tt1) / 86400;
}

void clearScreen() {
#ifdef _WIN32
    system("cls");
#else
    system("clear");
#endif
}

void pause() {
    cout << "\n  Press Enter to continue...";
    cin.ignore(numeric_limits<streamsize>::max(), '\n');
}

string toLower(string s) {
    transform(s.begin(), s.end(), s.begin(), ::tolower);
    return s;
}

void printHeader(const string& title) {
    cout << "\n";
    cout << "  ╔══════════════════════════════════════════════════════╗\n";
    cout << "  ║  " << left << setw(52) << title << "║\n";
    cout << "  ╚══════════════════════════════════════════════════════╝\n\n";
}

void printLine() {
    cout << "  ──────────────────────────────────────────────────────\n";
}

// ─────────────────────────────────────────
//  COUNTER PERSISTENCE
// ─────────────────────────────────────────
void saveCounters() {
    ofstream f(COUNTER_FILE);
    f << nextBookId << "\n" << nextMemberId << "\n" << nextBorrowId << "\n";
}

void loadCounters() {
    ifstream f(COUNTER_FILE);
    if (f) f >> nextBookId >> nextMemberId >> nextBorrowId;
}

// ─────────────────────────────────────────
//  BOOK PERSISTENCE
// ─────────────────────────────────────────
void saveBooks(const vector<Book>& books) {
    ofstream f(BOOKS_FILE);
    for (const auto& b : books) {
        f << b.id << "|" << b.title << "|" << b.author << "|"
          << b.isbn << "|" << b.genre << "|" << b.year << "|"
          << b.totalCopies << "|" << b.availableCopies << "\n";
    }
}

vector<Book> loadBooks() {
    vector<Book> books;
    ifstream f(BOOKS_FILE);
    string line;
    while (getline(f, line)) {
        if (line.empty()) continue;
        istringstream ss(line);
        Book b;
        string tmp;
        getline(ss, tmp, '|'); b.id = stoi(tmp);
        getline(ss, b.title, '|');
        getline(ss, b.author, '|');
        getline(ss, b.isbn, '|');
        getline(ss, b.genre, '|');
        getline(ss, tmp, '|'); b.year = stoi(tmp);
        getline(ss, tmp, '|'); b.totalCopies = stoi(tmp);
        getline(ss, tmp, '|'); b.availableCopies = stoi(tmp);
        books.push_back(b);
    }
    return books;
}

// ─────────────────────────────────────────
//  MEMBER PERSISTENCE
// ─────────────────────────────────────────
void saveMembers(const vector<Member>& members) {
    ofstream f(MEMBERS_FILE);
    for (const auto& m : members) {
        f << m.id << "|" << m.name << "|" << m.email << "|"
          << m.phone << "|" << m.address << "|" << m.joinDate << "|"
          << (m.isActive ? 1 : 0) << "\n";
    }
}

vector<Member> loadMembers() {
    vector<Member> members;
    ifstream f(MEMBERS_FILE);
    string line;
    while (getline(f, line)) {
        if (line.empty()) continue;
        istringstream ss(line);
        Member m;
        string tmp;
        getline(ss, tmp, '|'); m.id = stoi(tmp);
        getline(ss, m.name, '|');
        getline(ss, m.email, '|');
        getline(ss, m.phone, '|');
        getline(ss, m.address, '|');
        getline(ss, m.joinDate, '|');
        getline(ss, tmp, '|'); m.isActive = (tmp == "1");
        members.push_back(m);
    }
    return members;
}

// ─────────────────────────────────────────
//  BORROW RECORD PERSISTENCE
// ─────────────────────────────────────────
void saveBorrowRecords(const vector<BorrowRecord>& records) {
    ofstream f(BORROW_FILE);
    for (const auto& r : records) {
        f << r.id << "|" << r.bookId << "|" << r.memberId << "|"
          << r.borrowDate << "|" << r.dueDate << "|"
          << r.returnDate << "|" << r.fine << "|"
          << (r.isReturned ? 1 : 0) << "\n";
    }
}

vector<BorrowRecord> loadBorrowRecords() {
    vector<BorrowRecord> records;
    ifstream f(BORROW_FILE);
    string line;
    while (getline(f, line)) {
        if (line.empty()) continue;
        istringstream ss(line);
        BorrowRecord r;
        string tmp;
        getline(ss, tmp, '|'); r.id = stoi(tmp);
        getline(ss, tmp, '|'); r.bookId = stoi(tmp);
        getline(ss, tmp, '|'); r.memberId = stoi(tmp);
        getline(ss, r.borrowDate, '|');
        getline(ss, r.dueDate, '|');
        getline(ss, r.returnDate, '|');
        getline(ss, tmp, '|'); r.fine = stod(tmp);
        getline(ss, tmp, '|'); r.isReturned = (tmp == "1");
        records.push_back(r);
    }
    return records;
}

// ─────────────────────────────────────────
//  LOOKUP HELPERS
// ─────────────────────────────────────────
Book* findBookById(vector<Book>& books, int id) {
    for (auto& b : books) if (b.id == id) return &b;
    return nullptr;
}

Member* findMemberById(vector<Member>& members, int id) {
    for (auto& m : members) if (m.id == id) return &m;
    return nullptr;
}

// ─────────────────────────────────────────
//  DISPLAY HELPERS
// ─────────────────────────────────────────
void printBook(const Book& b) {
    cout << "  │ ID      : " << b.id << "\n";
    cout << "  │ Title   : " << b.title << "\n";
    cout << "  │ Author  : " << b.author << "\n";
    cout << "  │ ISBN    : " << b.isbn << "\n";
    cout << "  │ Genre   : " << b.genre << "\n";
    cout << "  │ Year    : " << b.year << "\n";
    cout << "  │ Copies  : " << b.availableCopies << " / " << b.totalCopies << " available\n";
    printLine();
}

void printMember(const Member& m) {
    cout << "  │ ID      : " << m.id << "\n";
    cout << "  │ Name    : " << m.name << "\n";
    cout << "  │ Email   : " << m.email << "\n";
    cout << "  │ Phone   : " << m.phone << "\n";
    cout << "  │ Address : " << m.address << "\n";
    cout << "  │ Joined  : " << m.joinDate << "\n";
    cout << "  │ Status  : " << (m.isActive ? "Active" : "Inactive") << "\n";
    printLine();
}

void printRecord(const BorrowRecord& r, const vector<Book>& books, const vector<Member>& members) {
    const Book*   b = nullptr;
    const Member* m = nullptr;
    for (const auto& bk : books)   if (bk.id == r.bookId)   b = &bk;
    for (const auto& mb : members) if (mb.id == r.memberId) m = &mb;

    cout << "  │ Record ID   : " << r.id << "\n";
    cout << "  │ Book        : " << (b ? b->title : "Unknown") << " (ID:" << r.bookId << ")\n";
    cout << "  │ Member      : " << (m ? m->name  : "Unknown") << " (ID:" << r.memberId << ")\n";
    cout << "  │ Borrow Date : " << r.borrowDate << "\n";
    cout << "  │ Due Date    : " << r.dueDate << "\n";
    if (r.isReturned) {
        cout << "  │ Return Date : " << r.returnDate << "\n";
        cout << "  │ Fine        : $" << fixed << setprecision(2) << r.fine << "\n";
        cout << "  │ Status      : Returned\n";
    } else {
        string today = currentDate();
        int overdue = daysBetween(r.dueDate, today);
        if (overdue > 0) {
            cout << "  │ Overdue By  : " << overdue << " day(s)  |  Fine: $"
                 << fixed << setprecision(2) << (overdue * 1.0) << "\n";
            cout << "  │ Status      : ⚠  OVERDUE\n";
        } else {
            cout << "  │ Status      : Active\n";
        }
    }
    printLine();
}

// ═════════════════════════════════════════
//  BOOK MANAGEMENT
// ═════════════════════════════════════════
void addBook() {
    auto books = loadBooks();
    Book b;
    b.id = nextBookId++;

    printHeader("ADD NEW BOOK");
    cin.ignore(numeric_limits<streamsize>::max(), '\n');

    cout << "  Title   : "; getline(cin, b.title);
    cout << "  Author  : "; getline(cin, b.author);
    cout << "  ISBN    : "; getline(cin, b.isbn);
    cout << "  Genre   : "; getline(cin, b.genre);
    cout << "  Year    : "; cin >> b.year;
    cout << "  Copies  : "; cin >> b.totalCopies;
    b.availableCopies = b.totalCopies;

    books.push_back(b);
    saveBooks(books);
    saveCounters();
    cout << "\n  ✔  Book added successfully! (ID: " << b.id << ")\n";
    pause();
}

void viewAllBooks() {
    auto books = loadBooks();
    printHeader("ALL BOOKS");
    if (books.empty()) { cout << "  No books found.\n"; pause(); return; }
    for (const auto& b : books) { printLine(); printBook(b); }
    pause();
}

void searchBooks() {
    auto books = loadBooks();
    printHeader("SEARCH BOOKS");
    cout << "  Search (title/author/isbn/genre): ";
    cin.ignore(numeric_limits<streamsize>::max(), '\n');
    string q; getline(cin, q);
    string ql = toLower(q);

    bool found = false;
    for (const auto& b : books) {
        if (toLower(b.title).find(ql) != string::npos ||
            toLower(b.author).find(ql) != string::npos ||
            toLower(b.isbn).find(ql)   != string::npos ||
            toLower(b.genre).find(ql)  != string::npos) {
            printLine(); printBook(b); found = true;
        }
    }
    if (!found) cout << "  No matching books found.\n";
    pause();
}

void updateBook() {
    auto books = loadBooks();
    printHeader("UPDATE BOOK");
    cout << "  Enter Book ID: ";
    int id; cin >> id;
    Book* b = findBookById(books, id);
    if (!b) { cout << "  ✘  Book not found.\n"; pause(); return; }

    cout << "\n  Current details:\n"; printLine(); printBook(*b);
    cin.ignore(numeric_limits<streamsize>::max(), '\n');
    cout << "  (Leave blank to keep current value)\n\n";

    string tmp;
    cout << "  Title   [" << b->title   << "]: "; getline(cin, tmp); if (!tmp.empty()) b->title = tmp;
    cout << "  Author  [" << b->author  << "]: "; getline(cin, tmp); if (!tmp.empty()) b->author = tmp;
    cout << "  ISBN    [" << b->isbn    << "]: "; getline(cin, tmp); if (!tmp.empty()) b->isbn = tmp;
    cout << "  Genre   [" << b->genre   << "]: "; getline(cin, tmp); if (!tmp.empty()) b->genre = tmp;

    cout << "  Year    [" << b->year << "]: "; getline(cin, tmp);
    if (!tmp.empty()) b->year = stoi(tmp);

    cout << "  Total Copies [" << b->totalCopies << "]: "; getline(cin, tmp);
    if (!tmp.empty()) {
        int nc = stoi(tmp);
        int diff = nc - b->totalCopies;
        b->totalCopies = nc;
        b->availableCopies = max(0, b->availableCopies + diff);
    }

    saveBooks(books);
    cout << "\n  ✔  Book updated.\n";
    pause();
}

void deleteBook() {
    auto books = loadBooks();
    printHeader("DELETE BOOK");
    cout << "  Enter Book ID: ";
    int id; cin >> id;
    auto it = find_if(books.begin(), books.end(), [id](const Book& b){ return b.id == id; });
    if (it == books.end()) { cout << "  ✘  Book not found.\n"; pause(); return; }

    cout << "  Deleting: " << it->title << "  — Confirm? (y/n): ";
    char c; cin >> c;
    if (c == 'y' || c == 'Y') {
        books.erase(it);
        saveBooks(books);
        cout << "  ✔  Book deleted.\n";
    } else {
        cout << "  Cancelled.\n";
    }
    pause();
}

// ═════════════════════════════════════════
//  MEMBER MANAGEMENT
// ═════════════════════════════════════════
void addMember() {
    auto members = loadMembers();
    Member m;
    m.id       = nextMemberId++;
    m.joinDate = currentDate();
    m.isActive = true;

    printHeader("ADD NEW MEMBER");
    cin.ignore(numeric_limits<streamsize>::max(), '\n');
    cout << "  Name    : "; getline(cin, m.name);
    cout << "  Email   : "; getline(cin, m.email);
    cout << "  Phone   : "; getline(cin, m.phone);
    cout << "  Address : "; getline(cin, m.address);

    members.push_back(m);
    saveMembers(members);
    saveCounters();
    cout << "\n  ✔  Member added! (ID: " << m.id << ")\n";
    pause();
}

void viewAllMembers() {
    auto members = loadMembers();
    printHeader("ALL MEMBERS");
    if (members.empty()) { cout << "  No members found.\n"; pause(); return; }
    for (const auto& m : members) { printLine(); printMember(m); }
    pause();
}

void searchMembers() {
    auto members = loadMembers();
    printHeader("SEARCH MEMBERS");
    cout << "  Search (name/email/phone): ";
    cin.ignore(numeric_limits<streamsize>::max(), '\n');
    string q; getline(cin, q);
    string ql = toLower(q);

    bool found = false;
    for (const auto& m : members) {
        if (toLower(m.name).find(ql)  != string::npos ||
            toLower(m.email).find(ql) != string::npos ||
            m.phone.find(q) != string::npos) {
            printLine(); printMember(m); found = true;
        }
    }
    if (!found) cout << "  No matching members found.\n";
    pause();
}

void updateMember() {
    auto members = loadMembers();
    printHeader("UPDATE MEMBER");
    cout << "  Enter Member ID: ";
    int id; cin >> id;
    Member* m = findMemberById(members, id);
    if (!m) { cout << "  ✘  Member not found.\n"; pause(); return; }

    printLine(); printMember(*m);
    cin.ignore(numeric_limits<streamsize>::max(), '\n');
    cout << "  (Leave blank to keep current value)\n\n";

    string tmp;
    cout << "  Name    [" << m->name    << "]: "; getline(cin, tmp); if (!tmp.empty()) m->name = tmp;
    cout << "  Email   [" << m->email   << "]: "; getline(cin, tmp); if (!tmp.empty()) m->email = tmp;
    cout << "  Phone   [" << m->phone   << "]: "; getline(cin, tmp); if (!tmp.empty()) m->phone = tmp;
    cout << "  Address [" << m->address << "]: "; getline(cin, tmp); if (!tmp.empty()) m->address = tmp;
    cout << "  Active? (1=yes 0=no) [" << m->isActive << "]: "; getline(cin, tmp);
    if (!tmp.empty()) m->isActive = (tmp == "1");

    saveMembers(members);
    cout << "\n  ✔  Member updated.\n";
    pause();
}

void deleteMember() {
    auto members = loadMembers();
    printHeader("DELETE MEMBER");
    cout << "  Enter Member ID: ";
    int id; cin >> id;
    auto it = find_if(members.begin(), members.end(), [id](const Member& m){ return m.id == id; });
    if (it == members.end()) { cout << "  ✘  Member not found.\n"; pause(); return; }

    cout << "  Deleting: " << it->name << "  — Confirm? (y/n): ";
    char c; cin >> c;
    if (c == 'y' || c == 'Y') {
        members.erase(it);
        saveMembers(members);
        cout << "  ✔  Member deleted.\n";
    } else {
        cout << "  Cancelled.\n";
    }
    pause();
}

// ═════════════════════════════════════════
//  BORROW / RETURN
// ═════════════════════════════════════════
void borrowBook() {
    auto books   = loadBooks();
    auto members = loadMembers();
    auto records = loadBorrowRecords();

    printHeader("BORROW A BOOK");
    cout << "  Member ID : "; int mid; cin >> mid;
    Member* m = findMemberById(members, mid);
    if (!m || !m->isActive) { cout << "  ✘  Member not found or inactive.\n"; pause(); return; }

    // check if member already has 3 active borrows
    int active = 0;
    for (const auto& r : records)
        if (r.memberId == mid && !r.isReturned) active++;
    if (active >= 3) { cout << "  ✘  Member has reached the 3-book borrow limit.\n"; pause(); return; }

    cout << "  Book ID   : "; int bid; cin >> bid;
    Book* b = findBookById(books, bid);
    if (!b) { cout << "  ✘  Book not found.\n"; pause(); return; }
    if (b->availableCopies <= 0) { cout << "  ✘  No copies available.\n"; pause(); return; }

    BorrowRecord r;
    r.id         = nextBorrowId++;
    r.bookId     = bid;
    r.memberId   = mid;
    r.borrowDate = currentDate();
    r.dueDate    = addDays(r.borrowDate, 14);  // 2-week loan
    r.returnDate = "";
    r.fine       = 0.0;
    r.isReturned = false;

    b->availableCopies--;
    records.push_back(r);

    saveBooks(books);
    saveBorrowRecords(records);
    saveCounters();

    cout << "\n  ✔  Book borrowed!\n";
    cout << "     Record ID : " << r.id << "\n";
    cout << "     Due Date  : " << r.dueDate << "\n";
    pause();
}

void returnBook() {
    auto books   = loadBooks();
    auto members = loadMembers();
    auto records = loadBorrowRecords();

    printHeader("RETURN A BOOK");
    cout << "  Borrow Record ID: "; int rid; cin >> rid;

    BorrowRecord* r = nullptr;
    for (auto& rec : records) if (rec.id == rid) { r = &rec; break; }
    if (!r)             { cout << "  ✘  Record not found.\n"; pause(); return; }
    if (r->isReturned)  { cout << "  ✘  Already returned.\n"; pause(); return; }

    r->returnDate = currentDate();
    r->isReturned = true;

    int overdue = daysBetween(r->dueDate, r->returnDate);
    r->fine = (overdue > 0) ? overdue * 1.0 : 0.0;   // $1 per overdue day

    Book* b = findBookById(books, r->bookId);
    if (b) b->availableCopies++;

    saveBooks(books);
    saveBorrowRecords(records);

    cout << "\n  ✔  Book returned on " << r->returnDate << "\n";
    if (r->fine > 0)
        cout << "  ⚠  Late fine: $" << fixed << setprecision(2) << r->fine << "\n";
    else
        cout << "  No fine. Returned on time.\n";
    pause();
}

void viewAllBorrowRecords() {
    auto books   = loadBooks();
    auto members = loadMembers();
    auto records = loadBorrowRecords();

    printHeader("ALL BORROW RECORDS");
    if (records.empty()) { cout << "  No records found.\n"; pause(); return; }
    for (const auto& r : records) { printLine(); printRecord(r, books, members); }
    pause();
}

void viewActiveLoans() {
    auto books   = loadBooks();
    auto members = loadMembers();
    auto records = loadBorrowRecords();

    printHeader("ACTIVE LOANS");
    bool found = false;
    for (const auto& r : records) {
        if (!r.isReturned) { printLine(); printRecord(r, books, members); found = true; }
    }
    if (!found) cout << "  No active loans.\n";
    pause();
}

void viewOverdueBooks() {
    auto books   = loadBooks();
    auto members = loadMembers();
    auto records = loadBorrowRecords();
    string today = currentDate();

    printHeader("OVERDUE BOOKS");
    bool found = false;
    for (const auto& r : records) {
        if (!r.isReturned && daysBetween(r.dueDate, today) > 0) {
            printLine(); printRecord(r, books, members); found = true;
        }
    }
    if (!found) cout << "  No overdue books. 🎉\n";
    pause();
}

void memberBorrowHistory() {
    auto books   = loadBooks();
    auto members = loadMembers();
    auto records = loadBorrowRecords();

    printHeader("MEMBER BORROW HISTORY");
    cout << "  Member ID: "; int mid; cin >> mid;
    Member* m = findMemberById(members, mid);
    if (!m) { cout << "  ✘  Member not found.\n"; pause(); return; }

    cout << "\n  History for: " << m->name << "\n";
    bool found = false;
    for (const auto& r : records) {
        if (r.memberId == mid) { printLine(); printRecord(r, books, members); found = true; }
    }
    if (!found) cout << "  No borrow history.\n";
    pause();
}

// ═════════════════════════════════════════
//  REPORTS & STATISTICS
// ═════════════════════════════════════════
void showStatistics() {
    auto books   = loadBooks();
    auto members = loadMembers();
    auto records = loadBorrowRecords();
    string today = currentDate();

    int totalBooks = 0, totalCopies = 0, availCopies = 0;
    for (const auto& b : books) {
        totalBooks++;
        totalCopies  += b.totalCopies;
        availCopies  += b.availableCopies;
    }

    int totalMembers = 0, activeMembers = 0;
    for (const auto& m : members) {
        totalMembers++;
        if (m.isActive) activeMembers++;
    }

    int totalLoans = 0, activeLoans = 0, overdueLoans = 0;
    double totalFines = 0.0;
    for (const auto& r : records) {
        totalLoans++;
        if (!r.isReturned) {
            activeLoans++;
            if (daysBetween(r.dueDate, today) > 0) overdueLoans++;
        }
        totalFines += r.fine;
    }

    printHeader("LIBRARY STATISTICS");
    printLine();
    cout << "  📚 BOOKS\n";
    cout << "     Unique Titles    : " << totalBooks << "\n";
    cout << "     Total Copies     : " << totalCopies << "\n";
    cout << "     Available Copies : " << availCopies << "\n";
    printLine();
    cout << "  👤 MEMBERS\n";
    cout << "     Total Members    : " << totalMembers << "\n";
    cout << "     Active Members   : " << activeMembers << "\n";
    printLine();
    cout << "  📋 LOANS\n";
    cout << "     Total Loans      : " << totalLoans << "\n";
    cout << "     Active Loans     : " << activeLoans << "\n";
    cout << "     Overdue Loans    : " << overdueLoans << "\n";
    cout << "     Total Fines      : $" << fixed << setprecision(2) << totalFines << "\n";
    printLine();
    pause();
}

// ═════════════════════════════════════════
//  SUB-MENUS
// ═════════════════════════════════════════
void bookMenu() {
    int choice;
    do {
        clearScreen();
        printHeader("BOOK MANAGEMENT");
        cout << "  [1] Add Book\n";
        cout << "  [2] View All Books\n";
        cout << "  [3] Search Books\n";
        cout << "  [4] Update Book\n";
        cout << "  [5] Delete Book\n";
        cout << "  [0] Back\n\n";
        cout << "  Choice: "; cin >> choice;
        switch (choice) {
            case 1: addBook();      break;
            case 2: viewAllBooks(); break;
            case 3: searchBooks();  break;
            case 4: updateBook();   break;
            case 5: deleteBook();   break;
        }
    } while (choice != 0);
}

void memberMenu() {
    int choice;
    do {
        clearScreen();
        printHeader("MEMBER MANAGEMENT");
        cout << "  [1] Add Member\n";
        cout << "  [2] View All Members\n";
        cout << "  [3] Search Members\n";
        cout << "  [4] Update Member\n";
        cout << "  [5] Delete Member\n";
        cout << "  [0] Back\n\n";
        cout << "  Choice: "; cin >> choice;
        switch (choice) {
            case 1: addMember();      break;
            case 2: viewAllMembers(); break;
            case 3: searchMembers();  break;
            case 4: updateMember();   break;
            case 5: deleteMember();   break;
        }
    } while (choice != 0);
}

void borrowMenu() {
    int choice;
    do {
        clearScreen();
        printHeader("BORROW / RETURN");
        cout << "  [1] Borrow a Book\n";
        cout << "  [2] Return a Book\n";
        cout << "  [3] View All Records\n";
        cout << "  [4] View Active Loans\n";
        cout << "  [5] View Overdue Books\n";
        cout << "  [6] Member Borrow History\n";
        cout << "  [0] Back\n\n";
        cout << "  Choice: "; cin >> choice;
        switch (choice) {
            case 1: borrowBook();          break;
            case 2: returnBook();          break;
            case 3: viewAllBorrowRecords(); break;
            case 4: viewActiveLoans();     break;
            case 5: viewOverdueBooks();    break;
            case 6: memberBorrowHistory(); break;
        }
    } while (choice != 0);
}

// ═════════════════════════════════════════
//  SEED DATA (first run)
// ═════════════════════════════════════════
void seedDataIfEmpty() {
    auto books = loadBooks();
    if (!books.empty()) return;

    // Seed books
    vector<Book> seedBooks = {
        {nextBookId++, "The Great Gatsby",          "F. Scott Fitzgerald", "978-0743273565", "Classic",        1925, 3, 3},
        {nextBookId++, "To Kill a Mockingbird",      "Harper Lee",          "978-0061935466", "Fiction",        1960, 2, 2},
        {nextBookId++, "1984",                        "George Orwell",       "978-0451524935", "Dystopian",      1949, 4, 4},
        {nextBookId++, "The Catcher in the Rye",     "J.D. Salinger",       "978-0316769174", "Fiction",        1951, 2, 2},
        {nextBookId++, "Brave New World",             "Aldous Huxley",       "978-0060850524", "Sci-Fi",         1932, 3, 3},
        {nextBookId++, "The Hobbit",                  "J.R.R. Tolkien",      "978-0618260300", "Fantasy",        1937, 2, 2},
        {nextBookId++, "Harry Potter and the Sorcerer's Stone", "J.K. Rowling", "978-0439708180", "Fantasy",   1997, 5, 5},
        {nextBookId++, "The Alchemist",               "Paulo Coelho",        "978-0061122415", "Philosophy",    1988, 3, 3},
    };
    saveBooks(seedBooks);

    // Seed members
    vector<Member> seedMembers = {
        {nextMemberId++, "Alice Johnson", "alice@email.com",  "555-0101", "123 Maple St",  "2024-01-10", true},
        {nextMemberId++, "Bob Smith",     "bob@email.com",    "555-0102", "456 Oak Ave",   "2024-02-15", true},
        {nextMemberId++, "Carol White",   "carol@email.com",  "555-0103", "789 Pine Rd",   "2024-03-20", true},
    };
    saveMembers(seedMembers);
    saveCounters();
}

// ═════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════
int main() {
#ifdef _WIN32
    SetConsoleOutputCP(CP_UTF8);
    system("if not exist data mkdir data");
#else
    // Ensure data directory exists
    system("mkdir -p data");
#endif

    loadCounters();
    seedDataIfEmpty();

    int choice;
    do {
        clearScreen();
        cout << "\n";
        cout << "  ╔══════════════════════════════════════════════════════╗\n";
        cout << "  ║           📖  LIBRARY MANAGEMENT SYSTEM  📖          ║\n";
        cout << "  ║                  Version 1.0.0                       ║\n";
        cout << "  ╚══════════════════════════════════════════════════════╝\n\n";
        cout << "  [1]  Book Management\n";
        cout << "  [2]  Member Management\n";
        cout << "  [3]  Borrow / Return\n";
        cout << "  [4]  Statistics & Reports\n";
        cout << "  [0]  Exit\n\n";
        cout << "  Choice: ";
        cin >> choice;
        switch (choice) {
            case 1: bookMenu();       break;
            case 2: memberMenu();     break;
            case 3: borrowMenu();     break;
            case 4: showStatistics(); break;
            case 0: cout << "\n  Goodbye! 👋\n\n"; break;
            default: cout << "  Invalid option.\n";
        }
    } while (choice != 0);

    return 0;
}
