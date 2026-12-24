<!-- 원문: https://docs.python.org/3.15/library/dbm.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `dbm` — 유닉스 “데이터베이스” 인터페이스

**소스 코드:** [Lib/dbm/__init__.py](https://github.com/python/cpython/tree/3.15/Lib/dbm/__init__.py)

---

`dbm`은 여러 DBM 데이터베이스 변형에 대한 일반 인터페이스입니다:

- [`dbm.sqlite3`](#module-dbm.sqlite3 "dbm.sqlite3: SQLite backend for dbm")
- [`dbm.gnu`](#module-dbm.gnu "dbm.gnu: GNU database manager")
- [`dbm.ndbm`](#module-dbm.ndbm "dbm.ndbm: The New Database Manager")

이러한 모듈 중 어느 것도 설치되어 있지 않으면, 모듈 [`dbm.dumb`](#module-dbm.dumb "dbm.dumb: Portable implementation of the simple DBM interface.")의 느리지만 간단한 구현이 사용됩니다. Oracle Berkeley DB에 대한 [제삼자 인터페이스](https://www.jcea.es/programacion/pybsddb.htm)가 있습니다.

참고

하부 모듈 중 어느 것도 데이터베이스 파일이 사용하는 디스크 공간을 자동으로 줄이지 않습니다. 그러나 [`dbm.sqlite3`](#module-dbm.sqlite3 "dbm.sqlite3: SQLite backend for dbm"), [`dbm.gnu`](#module-dbm.gnu "dbm.gnu: GNU database manager") 및 [`dbm.dumb`](#module-dbm.dumb "dbm.dumb: Portable implementation of the simple DBM interface.")는 이 목적으로 사용할 수 있는 `reorganize()` 메서드를 제공합니다.

**exception dbm.error**
  지원되는 각 모듈에 의해 발생할 수 있는 예외를 포함하는 튜플. 역시 [`dbm.error`](#dbm.error "dbm.error")라고 이름 붙인 고유한 예외를 첫 번째 항목으로 갖고 있습니다 — `dbm.error`가 발생할 때 이것이 사용됩니다.

**dbm.whichdb(*filename*)**
  이 함수는 사용 가능한 몇 가지 간단한 데이터베이스 모듈 — [`dbm.sqlite3`](#module-dbm.sqlite3 "dbm.sqlite3: SQLite backend for dbm"), [`dbm.gnu`](#module-dbm.gnu "dbm.gnu: GNU database manager"), [`dbm.ndbm`](#module-dbm.ndbm "dbm.ndbm: The New Database Manager") 또는 [`dbm.dumb`](#module-dbm.dumb "dbm.dumb: Portable implementation of the simple DBM interface.") — 중 어느 것을 사용하여 주어진 파일을 열어야 하는지 추측합니다.

  다음 값 중 하나를 반환합니다:

  - 읽을 수 없거나 존재하지 않아 파일을 열 수 없으면 `None`
  - 파일 형식을 추측할 수 없으면 빈 문자열(`''`)
  - 필요한 모듈 이름을 포함하는 문자열, 가령 `'dbm.ndbm'`이나 `'dbm.gnu'`

  버전 3.11에서 변경: *filename*은 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**dbm.open(*file*, *flag='r'*, *mode=0o666*)**
  데이터베이스를 열고 해당 데이터베이스 객체를 반환합니다.

  **매개변수:**
    - **file** ([path-like object](../glossary.md#term-path-like-object)) – 열 데이터베이스 파일. 데이터베이스 파일이 이미 존재하면, [`whichdb()`](#dbm.whichdb "dbm.whichdb") 함수를 사용하여 유형을 판별하고 적절한 모듈이 사용됩니다; 존재하지 않으면, 위에 나열된 것 중 임포트 할 수 있는 첫 번째 서브 모듈이 사용됩니다.
    - **flag** ([*str*](../builtins/stdtypes.md#str "str")) –

      - `'r'` (기본값): 기존 데이터베이스를 읽기 전용으로 엽니다.
      - `'w'`: 기존 데이터베이스를 읽기와 쓰기용으로 엽니다.
      - `'c'`: 데이터베이스를 읽기와 쓰기용으로 엽니다. 존재하지 않으면 새로 만듭니다.
      - `'n'`: 항상 새로운 빈 데이터베이스를 만들고, 읽기와 쓰기용으로 엽니다.
    - **mode** ([*int*](../builtins/functions.md#int "int")) – 파일의 유닉스 파일 액세스 모드 (기본값: 8진수 `0o666`). 데이터베이스를 만들어야 할 때만 사용됩니다.

  버전 3.11에서 변경: *file*은 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

[`open()`](#dbm.open "dbm.open")이 반환하는 객체는 가변 [매핑](../glossary.md#term-mapping)의 기본 기능을 지원합니다. 키와 해당 값을 저장, 조회 및 삭제할 수 있고, 이터레이션, [`in`](../reference/expressions.md#in) 연산자, 메서드 `keys()`, `get()`, `setdefault()` 및 `clear()`를 사용할 수 있습니다. `keys()` 메서드는 뷰 객체 대신 리스트를 반환합니다. `setdefault()` 메서드에는 두 개의 인자가 필요합니다.

키와 값은 항상 [`bytes`](../builtins/stdtypes.md#bytes "bytes")로 저장됩니다. 이것은 문자열이 사용될 때 저장되기 전에 묵시적으로 기본 인코딩으로 변환됨을 의미합니다. 허용되는 형에 대한 자세한 정보는 [키와 값의 형](#dbm-key-value-types)를 참조하세요.

이 객체는 [`with`](../reference/compound_stmts.md#with) 문에서도 사용되도록 지원해서, 완료될 때 자동으로 닫힙니다.

버전 3.2에서 변경: 이제 모든 `dbm` 백엔드에서 `get()`과 `setdefault()` 메서드를 사용할 수 있습니다.

버전 3.4에서 변경: [`open()`](#dbm.open "dbm.open")이 반환한 객체에 컨텍스트 관리 프로토콜에 대한 기본 지원을 추가했습니다.

버전 3.8에서 변경: 읽기 전용 데이터베이스에서 키를 삭제하면 [`KeyError`](../builtins/exceptions.md#KeyError "KeyError") 대신 데이터베이스 모듈 특정 예외가 발생합니다.

버전 3.13에서 변경: 이제 모든 `dbm` 백엔드에서 `clear()` 메서드를 사용할 수 있습니다.

## 키와 값의 형

키와 값으로 허용되는 형은 백엔드에 따라 다릅니다. 아래에 언급된 경우를 제외하고, 키와 값은 같은 방식으로 처리됩니다:

- **전통적인 백엔드:**

  - [`dbm.gnu`](#module-dbm.gnu "dbm.gnu: GNU database manager")와 [`dbm.ndbm`](#module-dbm.ndbm "dbm.ndbm: The New Database Manager"): [`str`](../builtins/stdtypes.md#str "str")과 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 받아들입니다.
  - [`dbm.dumb`](#module-dbm.dumb "dbm.dumb: Portable implementation of the simple DBM interface."): [`str`](../builtins/stdtypes.md#str "str")과 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 받아들입니다. [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray")는 값으로는 허용되지만 키로는 허용되지 않습니다.
- **SQLite 백엔드** ([`dbm.sqlite3`](#module-dbm.sqlite3 "dbm.sqlite3: SQLite backend for dbm")): [`str`](../builtins/stdtypes.md#str "str"), [`bytes`](../builtins/stdtypes.md#bytes "bytes"), [`int`](../builtins/functions.md#int "int"), [`float`](../builtins/functions.md#float "float"), [`bool`](../builtins/functions.md#bool "bool"), [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray"), [`memoryview`](../builtins/stdtypes.md#memoryview "memoryview") 및 [`array.array`](array.md#array.array "array.array") 객체를 받아들입니다.

**저장 형식:**

모든 키와 값은 데이터베이스에 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체로 저장됩니다. 조회할 때는, 저장된 원래 형과 관계없이 항상 바이트열을 돌려받습니다.

**형 변환 예:**

- `db['key'] = 'string'`은 `b'string'`으로 저장됩니다
- `db['key'] = bytearray(b'data')`는 `b'data'`로 저장됩니다 ([`dbm.dumb`](#module-dbm.dumb "dbm.dumb: Portable implementation of the simple DBM interface.")와 [`dbm.sqlite3`](#module-dbm.sqlite3 "dbm.sqlite3: SQLite backend for dbm")만)
- `db['key'] = 42`는 `b'42'`로 저장됩니다 ([`dbm.sqlite3`](#module-dbm.sqlite3 "dbm.sqlite3: SQLite backend for dbm")만)
- `db['key'] = 3.14`는 `b'3.14'`로 저장됩니다 ([`dbm.sqlite3`](#module-dbm.sqlite3 "dbm.sqlite3: SQLite backend for dbm")만)
- `db['key'] = True`는 `b'1'`로 저장됩니다 ([`dbm.sqlite3`](#module-dbm.sqlite3 "dbm.sqlite3: SQLite backend for dbm")만)
- `db['key'] = False`는 `b'0'`으로 저장됩니다 ([`dbm.sqlite3`](#module-dbm.sqlite3 "dbm.sqlite3: SQLite backend for dbm")만)
- `db['key'] = memoryview(b'data')`는 `b'data'`로 저장됩니다 ([`dbm.sqlite3`](#module-dbm.sqlite3 "dbm.sqlite3: SQLite backend for dbm")만)
- `db['key'] = array.array('i', [1, 2, 3])`은 바이트열로 저장됩니다 (예를 들어, 리틀 엔디언에서: `b'\x01\x00\x00\x00\x02\x00\x00\x00\x03\x00\x00\x00'`) ([`dbm.sqlite3`](#module-dbm.sqlite3 "dbm.sqlite3: SQLite backend for dbm")만)

다음 예제는 일부 호스트 명과 해당 제목을 기록한 다음, 데이터베이스의 내용을 인쇄합니다:

```python
import dbm

# Open database, creating it if necessary.
with dbm.open('cache', 'c') as db:

    # Record some values
    db[b'hello'] = b'there'
    db['www.python.org'] = 'Python Website'
    db['www.cnn.com'] = 'Cable News Network'

    # Note that the keys are considered bytes now.
    assert db[b'www.python.org'] == b'Python Website'
    # Notice how the value is now in bytes.
    assert db['www.cnn.com'] == b'Cable News Network'

    # Often-used methods of the dict interface work too.
    print(db.get('python.org', b'not present'))

    # Storing a non-string key or value behavior depends on the backend:
    # - Traditional backends (ndbm, gnu, dumb) will raise a TypeError
    # - The sqlite3 backend accepts it and converts to bytes
    db['www.yahoo.com'] = 4

# db is automatically closed when leaving the with statement.
```

더 보기

**모듈 [`shelve`](shelve.md#module-shelve "shelve: Python object persistence.")**
  문자열이 아닌 데이터를 저장하는 지속성 모듈.

개별 서브 모듈은 다음 섹션에서 설명합니다.

## `dbm.sqlite3` — dbm을 위한 SQLite 백엔드

버전 3.13에 추가.

**소스 코드:** [Lib/dbm/sqlite3.py](https://github.com/python/cpython/tree/3.15/Lib/dbm/sqlite3.py)

---

이 모듈은 표준 라이브러리 [`sqlite3`](sqlite3.md#module-sqlite3 "sqlite3: A DB-API 2.0 implementation using SQLite 3.x.") 모듈을 사용하여 `dbm` 모듈을 위한 SQLite 백엔드를 제공합니다. 따라서 `dbm.sqlite3`이 만든 파일은 `sqlite3`이나, SQLite CLI를 포함한 다른 모든 SQLite 브라우저로 열 수 있습니다.

[가용성](intro.md#availability): not WASI.

이 모듈은 웹어셈블리에서 작동하지 않거나 제공되지 않습니다. 자세한 내용은 [웹어셈블리 플랫폼](intro.md#wasm-availability)을 참조하세요.

**dbm.sqlite3.open(*filename*, */*, *flag='r'*, *mode=0o666*)**
  SQLite 데이터베이스를 엽니다.

  **매개변수:**
    - **filename** ([path-like object](../glossary.md#term-path-like-object)) – 열 데이터베이스의 경로.
    - **flag** ([*str*](../builtins/stdtypes.md#str "str")) –

      - `'r'` (기본값): 기존 데이터베이스를 읽기 전용으로 엽니다.
      - `'w'`: 기존 데이터베이스를 읽기와 쓰기용으로 엽니다.
      - `'c'`: 데이터베이스를 읽기와 쓰기용으로 엽니다. 존재하지 않으면 새로 만듭니다.
      - `'n'`: 항상 새로운 빈 데이터베이스를 만들고, 읽기와 쓰기용으로 엽니다.
    - **mode** – 파일의 유닉스 파일 액세스 모드 (기본값: 8진수 `0o666`), 데이터베이스를 만들어야 할 때만 사용됩니다.

  반환된 데이터베이스 객체는 가변 [매핑](../glossary.md#term-mapping)과 비슷하게 동작하지만, `keys()` 메서드는 리스트를 반환하고, `setdefault()` 메서드에는 두 개의 인자가 필요합니다. 또한 [`with`](../reference/compound_stmts.md#with) 키워드를 통한 “닫는(closing)” 컨텍스트 관리자를 지원합니다.

  다음 메서드도 제공됩니다:

  **sqlite3.close()**
    SQLite 데이터베이스를 닫습니다.

  **sqlite3.reorganize()**
    많은 삭제를 수행했고 디스크에서 사용되는 공간을 줄이고 싶으면, 이 메서드가 데이터베이스를 재구성합니다. 그렇지 않으면, 삭제된 파일 공간은 유지되다가 새 (키, 값) 쌍이 추가될 때 재사용됩니다.

    참고

    재구성하는 동안, 원래 데이터베이스 크기의 최대 두 배에 해당하는 디스크 여유 공간이 필요합니다. 그러나 이 배수는 `dbm` 서브 모듈마다 다르다는 점에 유의하세요.

    버전 3.15에 추가.

## `dbm.gnu` — GNU 데이터베이스 관리자

**소스 코드:** [Lib/dbm/gnu.py](https://github.com/python/cpython/tree/3.15/Lib/dbm/gnu.py)

---

`dbm.gnu` 모듈은 GDBM 라이브러리에 대한 인터페이스를 제공합니다. [`dbm.ndbm`](#module-dbm.ndbm "dbm.ndbm: The New Database Manager") 모듈과 비슷하지만, 충돌 허용과 같은 추가 기능이 있습니다.

참고

`dbm.gnu`와 [`dbm.ndbm`](#module-dbm.ndbm "dbm.ndbm: The New Database Manager")이 만든 파일 형식은 호환되지 않으며 서로 바꿔서 사용할 수 없습니다.

[가용성](intro.md#availability): not Android, not iOS, not WASI.

이 모듈은 [모바일 플랫폼](intro.md#mobile-availability)이나 [웹어셈블리 플랫폼](intro.md#wasm-availability)에서 지원되지 않습니다.

[가용성](intro.md#availability): Unix.

**exception dbm.gnu.error**
  I/O 에러와 같은 `dbm.gnu` 특정 에러에서 발생합니다. 잘못된 키를 지정하는 것과 같은 일반적인 매핑 에러에서는 [`KeyError`](../builtins/exceptions.md#KeyError "KeyError")가 발생합니다.

**dbm.gnu.open_flags**
  [`open()`](#dbm.gnu.open "dbm.gnu.open")의 *flag* 매개변수가 지원하는 문자들의 문자열.

**dbm.gnu.open(*filename*, *flag='r'*, *mode=0o666*, */*)**
  GDBM 데이터베이스를 열고 `gdbm` 객체를 반환합니다.

  **매개변수:**
    - **filename** ([path-like object](../glossary.md#term-path-like-object)) – 열 데이터베이스 파일.
    - **flag** ([*str*](../builtins/stdtypes.md#str "str")) –

      - `'r'` (기본값): 기존 데이터베이스를 읽기 전용으로 엽니다.
      - `'w'`: 기존 데이터베이스를 읽기와 쓰기용으로 엽니다.
      - `'c'`: 데이터베이스를 읽기와 쓰기용으로 엽니다. 존재하지 않으면 새로 만듭니다.
      - `'n'`: 항상 새로운 빈 데이터베이스를 만들고, 읽기와 쓰기용으로 엽니다.

      데이터베이스를 여는 방법을 제어하기 위해 다음과 같은 추가 문자가 추가될 수 있습니다:

      - `'f'`: 데이터베이스를 빠른 모드로 엽니다. 데이터베이스로의 쓰기는 동기화되지 않습니다.
      - `'s'`: 동기화 모드. 데이터베이스 변경 사항이 파일에 즉시 기록됩니다.
      - `'u'`: 데이터베이스를 잠그지 않습니다.

      모든 플래그가 모든 버전의 GDBM에서 유효한 것은 아닙니다. 지원되는 플래그 문자의 목록은 `open_flags` 멤버를 참조하세요.
    - **mode** ([*int*](../builtins/functions.md#int "int")) – 파일의 유닉스 파일 액세스 모드 (기본값: 8진수 `0o666`). 데이터베이스를 만들어야 할 때만 사용됩니다.

  **예외 발생:**
    [**error**](#dbm.gnu.error "dbm.gnu.error") – 유효하지 않은 *flag* 인자가 전달될 때.

  버전 3.11에서 변경: *filename*은 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  `gdbm` 객체는 가변 [매핑](../glossary.md#term-mapping)과 비슷하게 동작하지만, 메서드 `items()`, `values()`, `pop()`, `popitem()` 및 `update()`는 지원되지 않고, `keys()` 메서드는 리스트를 반환하며, `setdefault()` 메서드에는 두 개의 인자가 필요합니다. 또한 [`with`](../reference/compound_stmts.md#with) 키워드를 통한 “닫는(closing)” 컨텍스트 관리자를 지원합니다.

  버전 3.2에서 변경: `get()`과 `setdefault()` 메서드가 추가되었습니다.

  버전 3.13에서 변경: `clear()` 메서드가 추가되었습니다.

  다음 메서드도 제공됩니다:

  **gdbm.close()**
    GDBM 데이터베이스를 닫습니다.

  **gdbm.firstkey()**
    이 메서드와 [`nextkey()`](#dbm.gnu.gdbm.nextkey "dbm.gnu.gdbm.nextkey") 메서드를 사용하여 데이터베이스의 모든 키를 순회할 수 있습니다. 순회는 GDBM의 내부 해시값 순이며, 키의 값으로 정렬되지 않습니다. 이 메서드는 시작 키를 반환합니다.

  **gdbm.nextkey(*key*)**
    순회에서 *key* 뒤에 오는 키를 반환합니다. 다음 코드는 메모리에 모든 키를 포함하는 리스트를 만들지 않고, 데이터베이스 `db`의 모든 키를 인쇄합니다:

    ```python
    k = db.firstkey()
    while k is not None:
        print(k)
        k = db.nextkey(k)
    ```

  **gdbm.reorganize()**
    많은 삭제를 수행한 후에, GDBM 파일이 사용하는 공간을 줄이려면, 이 루틴이 데이터베이스를 재구성합니다. `gdbm` 객체는 이 재구성을 사용할 때 외에는 데이터베이스 파일의 길이를 줄이지 않습니다; 그렇지 않으면, 삭제된 파일 공간이 유지되고 새 (키, 값) 쌍이 추가될 때 재사용됩니다.

    참고

    재구성하는 동안, 원래 데이터베이스 크기의 최대 한 배에 해당하는 디스크 여유 공간이 필요합니다. 그러나 이 배수는 `dbm` 서브 모듈마다 다르다는 점에 유의하세요.

  **gdbm.sync()**
    데이터베이스가 빠른 모드로 열렸을 때, 이 메서드를 사용하면 기록되지 않은 데이터가 디스크에 기록됩니다.

## `dbm.ndbm` — 새 데이터베이스 관리자(New Database Manager)

**소스 코드:** [Lib/dbm/ndbm.py](https://github.com/python/cpython/tree/3.15/Lib/dbm/ndbm.py)

---

`dbm.ndbm` 모듈은 NDBM 라이브러리에 대한 인터페이스를 제공합니다. 이 모듈은 “고전적인” NDBM 인터페이스나 GDBM 호환 인터페이스와 함께 사용할 수 있습니다.

참고

[`dbm.gnu`](#module-dbm.gnu "dbm.gnu: GNU database manager")와 `dbm.ndbm`이 만든 파일 형식은 호환되지 않으며 서로 바꿔서 사용할 수 없습니다.

경고

macOS의 일부로 제공되는 NDBM 라이브러리에는 값의 크기에 대한 문서화되지 않은 제한이 있어서, 이 제한보다 큰 값을 저장하면 데이터베이스 파일이 손상될 수 있습니다. 그러한 손상된 파일을 읽으면 심각한 충돌(세그먼트 폴트)이 발생할 수 있습니다.

[가용성](intro.md#availability): not Android, not iOS, not WASI.

이 모듈은 [모바일 플랫폼](intro.md#mobile-availability)이나 [웹어셈블리 플랫폼](intro.md#wasm-availability)에서 지원되지 않습니다.

[가용성](intro.md#availability): Unix.

**exception dbm.ndbm.error**
  I/O 에러와 같은 `dbm.ndbm` 특정 에러에서 발생합니다. 잘못된 키를 지정하는 것과 같은 일반적인 매핑 에러에서는 [`KeyError`](../builtins/exceptions.md#KeyError "KeyError")가 발생합니다.

**dbm.ndbm.library**
  사용된 NDBM 구현 라이브러리의 이름.

**dbm.ndbm.open(*filename*, *flag='r'*, *mode=0o666*, */*)**
  NDBM 데이터베이스를 열고 `ndbm` 객체를 반환합니다.

  **매개변수:**
    - **filename** ([path-like object](../glossary.md#term-path-like-object)) – 데이터베이스 파일의 (`.dir`이나 `.pag` 확장자가 제거된) 이름(basename)입니다.
    - **flag** ([*str*](../builtins/stdtypes.md#str "str")) –

      - `'r'` (기본값): 기존 데이터베이스를 읽기 전용으로 엽니다.
      - `'w'`: 기존 데이터베이스를 읽기와 쓰기용으로 엽니다.
      - `'c'`: 데이터베이스를 읽기와 쓰기용으로 엽니다. 존재하지 않으면 새로 만듭니다.
      - `'n'`: 항상 새로운 빈 데이터베이스를 만들고, 읽기와 쓰기용으로 엽니다.
    - **mode** ([*int*](../builtins/functions.md#int "int")) – 파일의 유닉스 파일 액세스 모드 (기본값: 8진수 `0o666`). 데이터베이스를 만들어야 할 때만 사용됩니다.

  버전 3.11에서 변경: filename으로 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  `ndbm` 객체는 가변 [매핑](../glossary.md#term-mapping)과 비슷하게 동작하지만, 메서드 `items()`, `values()`, `pop()`, `popitem()` 및 `update()`는 지원되지 않고, `keys()` 메서드는 리스트를 반환하며, `setdefault()` 메서드에는 두 개의 인자가 필요합니다. 또한 [`with`](../reference/compound_stmts.md#with) 키워드를 통한 “닫는(closing)” 컨텍스트 관리자를 지원합니다.

  버전 3.2에서 변경: `get()`과 `setdefault()` 메서드가 추가되었습니다.

  버전 3.13에서 변경: `clear()` 메서드가 추가되었습니다.

  다음 메서드도 제공됩니다:

  **ndbm.close()**
    NDBM 데이터베이스를 닫습니다.

## `dbm.dumb` — 이식성 있는 DBM 구현

**소스 코드:** [Lib/dbm/dumb.py](https://github.com/python/cpython/tree/3.15/Lib/dbm/dumb.py)

참고

`dbm.dumb` 모듈은 더 강인한 모듈을 사용할 수 없을 때 `dbm` 모듈을 위한 최후의 대안으로 만들어졌습니다. `dbm.dumb` 모듈은 속도를 위해 작성되지 않았으며 다른 데이터베이스 모듈만큼 많이 사용되지 않습니다.

---

`dbm.dumb` 모듈은 완전히 파이썬으로 작성된 지속적인 [`dict`](../builtins/stdtypes.md#dict "dict")와 비슷한 인터페이스를 제공합니다. [`dbm.gnu`](#module-dbm.gnu "dbm.gnu: GNU database manager")와 같은 다른 `dbm` 백엔드와 달리, 외부 라이브러리가 필요하지 않습니다.

`dbm.dumb` 모듈은 다음과 같은 것들을 정의합니다:

**exception dbm.dumb.error**
  I/O 에러와 같은 `dbm.dumb` 특정 에러에서 발생합니다. 잘못된 키를 지정하는 것과 같은 일반적인 매핑 에러에서는 [`KeyError`](../builtins/exceptions.md#KeyError "KeyError")가 발생합니다.

**dbm.dumb.open(*filename*, *flag='c'*, *mode=0o666*)**
  `dbm.dumb` 데이터베이스를 엽니다.

  **매개변수:**
    - **filename** – (확장자가 없는) 데이터베이스 파일의 기본 이름(basename). 새 데이터베이스는 다음 파일을 만듭니다: - `filename.dat` - `filename.dir`
    - **flag** ([*str*](../builtins/stdtypes.md#str "str")) –

      - `'r'`: 기존 데이터베이스를 읽기 전용으로 엽니다.
      - `'w'`: 기존 데이터베이스를 읽기와 쓰기용으로 엽니다.
      - `'c'` (기본값): 데이터베이스를 읽기와 쓰기용으로 엽니다. 존재하지 않으면 새로 만듭니다.
      - `'n'`: 항상 새로운 빈 데이터베이스를 만들고, 읽기와 쓰기용으로 엽니다.
    - **mode** ([*int*](../builtins/functions.md#int "int")) – 파일의 유닉스 파일 액세스 모드 (기본값: 8진수 `0o666`). 데이터베이스를 만들어야 할 때만 사용됩니다.

  경고

  파이썬 AST 컴파일러의 스택 깊이 제한으로 인해, 충분히 큰/복잡한 항목이 있는 데이터베이스를 로드할 때 파이썬 인터프리터가 충돌할 수 있습니다.

  경고

  `dbm.dumb`는 동시 읽기/쓰기 액세스를 지원하지 않습니다. (여러 개의 동시 읽기 액세스는 안전합니다.) 프로그램이 쓰기 위해 데이터베이스를 열었을 때, 다른 프로그램이 읽거나 쓰기 위해 그것을 열어서는 안 됩니다.

  버전 3.5에서 변경: *flag*이 `'n'` 일 때, [`open()`](#dbm.dumb.open "dbm.dumb.open")은 항상 새 데이터베이스를 만듭니다.

  버전 3.8에서 변경: *flag*가 `'r'`이면 데이터베이스는 읽기 전용으로 열립니다. *flag*가 `'r'`이나 `'w'`면 데이터베이스가 존재하지 않을 때 만들어지지 않습니다.

  버전 3.11에서 변경: *filename*은 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  반환된 데이터베이스 객체는 가변 [매핑](../glossary.md#term-mapping)과 비슷하게 동작하지만, `keys()`와 `items()` 메서드는 리스트를 반환하고, `setdefault()` 메서드에는 두 개의 인자가 필요합니다. 또한 [`with`](../reference/compound_stmts.md#with) 키워드를 통한 “닫는(closing)” 컨텍스트 관리자를 지원합니다.

  다음 메서드도 제공됩니다:

  **dumbdbm.close()**
    데이터베이스를 닫습니다.

  **dumbdbm.reorganize()**
    많은 삭제를 수행했고 디스크에서 사용되는 공간을 줄이고 싶으면, 이 메서드가 데이터베이스를 재구성합니다. 그렇지 않으면, 삭제된 파일 공간은 재사용되지 않습니다.

    참고

    재구성하는 동안, 추가 디스크 여유 공간이 필요하지 않습니다. 그러나 이 배수는 `dbm` 서브 모듈마다 다르다는 점에 유의하세요.

    버전 3.15에 추가.

  **dumbdbm.sync()**
    디스크 상의 디렉터리와 데이터 파일을 동기화합니다. 이 메서드는 [`shelve.Shelf.sync()`](shelve.md#shelve.Shelf.sync "shelve.Shelf.sync") 메서드에 의해 호출됩니다.
