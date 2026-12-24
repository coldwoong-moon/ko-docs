<!-- 원문: https://numpy.org/doc/stable/reference/c-api/strings.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NpyString API

버전 2.0에 추가.

이 API를 사용하면 NumPy StringDType 배열에 저장된 UTF-8 문자열 데이터에 접근할 수 있습니다. StringDType의 설계에 대한 더 깊이 있는 내용은 NEP-55를 참고하세요.

## 예제

### 문자열 불러오기

`StringDType`용 ufunc 구현을 작성한다고 합시다. `StringDType` 배열 항목의 시작을 가리키는 `const char *buf` 포인터와 배열 디스크립터에 대한 `PyArray_Descr *` 포인터가 주어지면 다음과 같이 하위 문자열 데이터에 접근할 수 있습니다.

```C
npy_string_allocator *allocator = NpyString_acquire_allocator(
        (PyArray_StringDTypeObject *)descr);

npy_static_string sdata = {0, NULL};
npy_packed_static_string *packed_string = (npy_packed_static_string *)buf;
int is_null = 0;

is_null = NpyString_load(allocator, packed_string, &sdata);

if (is_null == -1) {
    // failed to load string, set error
    return -1;
}
else if (is_null) {
    // handle missing string
    // sdata->buf is NULL
    // sdata->size is 0
}
else {
    // sdata->buf is a pointer to the beginning of a string
    // sdata->size is the size of the string
}
NpyString_release_allocator(allocator);
```

### 문자열 패킹하기

이 예는 새 문자열 항목을 배열에 패킹하는 방법을 보여 줍니다.

```C
char *str = "Hello world";
size_t size = 11;
npy_packed_static_string *packed_string = (npy_packed_static_string *)buf;

npy_string_allocator *allocator = NpyString_acquire_allocator(
        (PyArray_StringDTypeObject *)descr);

// copy contents of str into packed_string
if (NpyString_pack(allocator, packed_string, str, size) == -1) {
    // string packing failed, set error
    return -1;
}

// packed_string contains a copy of "Hello world"

NpyString_release_allocator(allocator);
```

## 타입

**type npy_packed_static_string**
  “패킹된” 인코딩 문자열을 나타내는 불투명 구조체입니다. 배열 버퍼의 개별 항목은 이 구조체의 인스턴스입니다. 구조체의 데이터에 직접 접근하는 것은 정의되지 않은 동작이며, 라이브러리의 향후 버전에서 문자열의 패킹된 표현이 바뀔 수 있습니다.

**type npy_static_string**
  UTF-8 문자열 데이터에 접근할 수 있게 하는, 언패킹된 문자열입니다.

  ```c
  typedef struct npy_unpacked_static_string {
      size_t size;
      const char *buf;
  } npy_static_string;
  ```

  **size_t size**
    문자열의 크기(바이트)입니다.

  **const char *buf**
    문자열 버퍼입니다. UTF-8로 인코딩된 바이트를 담습니다. 현재는 널 문자로 끝나지 않지만 앞으로 널 종결을 추가하기로 결정할 수도 있으므로, 널 종결의 유무에 의존하지 마세요.

    이것은 `const` 버퍼라는 점에 유의하세요. 배열의 항목을 변경하려면 새 문자열을 만들어 배열 항목에 패킹해야 합니다.

**type npy_string_allocator**
  문자열 할당을 처리하는 객체에 대한 불투명 포인터입니다. 할당자를 사용하기 전에 할당자 잠금을 획득해야 하며, 할당자가 관리하는 문자열과의 상호작용을 마친 뒤에는 잠금을 해제해야 합니다.

**type PyArray_StringDTypeObject**
  Python에서 StringDType 인스턴스를 뒷받침하는 C 구조체입니다. 어트리뷰트에는 객체를 만들 때의 설정, DType 인스턴스와 연결된 배열의 문자열 할당을 관리하는 `npy_string_allocator` 인스턴스, 그리고 캐스팅 및 ufunc 루프 구현에서 흔히 필요한 누락 문자열 객체에 대한 정보를 캐싱하는 몇 가지 어트리뷰트가 저장됩니다.

  ```c
  typedef struct {
      PyArray_Descr base;
      PyObject *na_object;
      char coerce;
      char has_nan_na;
      char has_string_na;
      char array_owned;
      npy_static_string default_string;
      npy_static_string na_name;
      npy_string_allocator *allocator;
  } PyArray_StringDTypeObject;
  ```

  **[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") base**
    기본 객체입니다. 모든 디스크립터 객체에 공통된 필드에 접근하려면 이 멤버를 사용하세요.

  **PyObject *na_object**
    널 값을 나타내는 객체에 대한 참조입니다. 널 값이 없으면(기본값) NULL입니다.

  **char coerce**
    문자열 강제 변환이 활성화되어 있으면 1, 그렇지 않으면 0입니다.

  **char has_nan_na**
    누락 문자열 객체가 (있는 경우) NaN과 비슷하면 1, 그렇지 않으면 0입니다.

  **char has_string_na**
    누락 문자열 객체가 (있는 경우) 문자열이면 1, 그렇지 않으면 0입니다.

  **char array_owned**
    배열이 StringDType 인스턴스를 소유하면 1, 그렇지 않으면 0입니다.

  **[npy_static_string](#c.npy_static_string "npy_static_string") default_string**
    연산에 사용할 기본 문자열입니다. 누락 문자열 객체가 문자열이면 누락 문자열의 문자열 데이터가 들어 있습니다.

  **[npy_static_string](#c.npy_static_string "npy_static_string") na_name**
    누락 문자열 객체가 있으면 그 이름이고, 없으면 빈 문자열입니다.

  **[npy_string_allocator](#c.npy_string_allocator "npy_string_allocator") allocator**
    이 디스크립터 인스턴스를 소유한 배열과 연결된 할당자 인스턴스입니다. 할당자에는 allocator_lock을 획득한 뒤에만 직접 접근해야 하며, 할당자가 더 이상 필요하지 않으면 즉시 잠금을 해제해야 합니다.

## 함수

**[npy_string_allocator](#c.npy_string_allocator "npy_string_allocator") *NpyString_acquire_allocator(const [PyArray_StringDTypeObject](#c.PyArray_StringDTypeObject "PyArray_StringDTypeObject") *descr)**
  `descr`에 연결된 할당자를 잠그는 뮤텍스를 획득합니다. 이 함수가 반환한 할당자에 대해 `NpyString_release_allocator`를 정확히 한 번 호출해야 합니다. 재진입이 불가능한 경우가 아니라면, 할당자 뮤텍스를 보유하는 동안 GIL이 필요한 함수를 호출해서는 안 된다는 점에 유의하세요. 그렇게 하면 교착 상태가 발생할 수 있습니다.

**void NpyString_acquire_allocators(size_t n_descriptors, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *const descrs[], [npy_string_allocator](#c.npy_string_allocator "npy_string_allocator") *allocators[])**
  여러 디스크립터에 연결된 할당자를 잠그는 뮤텍스를 동시에 획득합니다. 배열에 있는 각 StringDType 디스크립터에 대해, 연결된 할당자에 대한 포인터를 allocators 배열에 씁니다. 디스크립터 중 StringDType 인스턴스가 아닌 것이 있으면 allocators 배열의 해당 항목에 NULL을 씁니다.

  `n_descriptors`는 descrs 배열에서 검사해야 하는 디스크립터의 수입니다. `n_descriptors`개 요소 뒤의 디스크립터는 무시됩니다. `descrs` 배열에 n_descriptors개의 요소가 들어 있지 않으면 버퍼 오버플로가 발생합니다.

  같은 디스크립터에 대한 포인터를 여러 번 전달하면 할당자 뮤텍스는 한 번만 획득하지만 동일한 할당자 포인터를 적절히 설정합니다. 이 함수가 반환된 뒤에는 할당자 뮤텍스를 해제해야 합니다. `NpyString_release_allocators`를 참고하세요.

  할당자 뮤텍스를 보유하고 있고 재진입이 가능한 동안에는 GIL이 필요한 함수를 호출해서는 안 된다는 점에 유의하세요. 그렇게 하면 교착 상태가 발생할 수 있습니다.

**void NpyString_release_allocator([npy_string_allocator](#c.npy_string_allocator "npy_string_allocator") *allocator)**
  할당자를 잠그는 뮤텍스를 해제합니다. 할당자 뮤텍스를 획득하고 할당자가 필요한 모든 연산을 마친 뒤에 정확히 한 번 호출해야 합니다.

  여러 할당자를 해제해야 한다면 NpyString_release_allocators를 참고하세요. 이 함수는 같은 할당자에 대한 참조가 여러 개 주어졌을 때 할당자를 한 번만 해제하도록 올바르게 처리할 수 있습니다.

**void NpyString_release_allocators(size_t length, [npy_string_allocator](#c.npy_string_allocator "npy_string_allocator") *allocators[])**
  N개의 할당자를 잠그는 뮤텍스를 해제합니다. `length`는 allocators 배열의 길이입니다. NULL 항목은 무시됩니다.

  같은 할당자에 대한 포인터를 여러 번 전달하면 할당자 뮤텍스를 한 번만 해제합니다.

**int NpyString_load([npy_string_allocator](#c.npy_string_allocator "npy_string_allocator") *allocator, const [npy_packed_static_string](#c.npy_packed_static_string "npy_packed_static_string") *packed_string, [npy_static_string](#c.npy_static_string "npy_static_string") *unpacked_string)**
  `packed_string`의 패킹된 내용을 `unpacked_string`으로 추출합니다.

  `unpacked_string`은 `packed_string` 데이터에 대한 읽기 전용 뷰이며, 문자열 데이터를 수정하는 데 사용해서는 안 됩니다. `packed_string`이 널 문자열이면 `unpacked_string.buf`를 NULL 포인터로 설정합니다. 문자열 언패킹에 실패하면 -1을, `packed_string`이 널 문자열이면 1을, 그 밖의 경우에는 0을 반환합니다.

  유용한 패턴은 `{0, NULL}`로 초기화한 npy_static_string 인스턴스를 스택에 할당하여 정의하고, 스택에 할당된 이 언패킹된 문자열에 대한 포인터를 이 함수에 전달하는 것입니다. 이 함수를 사용하면 문자열을 언패킹하는 동시에 널 문자열인지 판단할 수 있습니다.

**int NpyString_pack_null([npy_string_allocator](#c.npy_string_allocator "npy_string_allocator") *allocator, [npy_packed_static_string](#c.npy_packed_static_string "npy_packed_static_string") *packed_string)**
  널 문자열을 `packed_string`에 패킹합니다. 성공하면 0을, 실패하면 -1을 반환합니다.

**int NpyString_pack([npy_string_allocator](#c.npy_string_allocator "npy_string_allocator") *allocator, [npy_packed_static_string](#c.npy_packed_static_string "npy_packed_static_string") *packed_string, const char *buf, size_t size)**
  `buf`가 가리키는 버퍼의 처음 `size`개 항목을 복사하여 `packed_string`에 패킹합니다. 성공하면 0을, 실패하면 -1을 반환합니다.

  `buf` 포인터는 유효하고 완전한 UTF-8을 담고 있어야 합니다. `NpyString_pack` 함수는 이를 검증하지 않습니다.
