<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/reference/internals/internals-sds/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 문자열 내부

Redis 문자열의 원래 구현에 대한 가이드

**참고: 이 문서는 Redis를 만든 Salvatore Sanfilippo가 Redis 개발 초기(2010년경)에 작성했습니다. 가상 메모리(Virtual Memory)는 Redis 2.6부터 사용 중단되었으므로, 이 문서는 역사적 관심을 위해서만 여기에 있습니다.**

Redis 문자열의 구현은 `sds.c`에 있습니다(`sds`는 Simple Dynamic Strings의 약자입니다). 이 구현은 [https://github.com/antirez/sds](https://github.com/antirez/sds)에서 독립 실행형 라이브러리로도 사용할 수 있습니다.

`sds.h`에 선언된 C 구조체 `sdshdr`은 Redis 문자열을 나타냅니다.

```
struct sdshdr {
    long len;
    long free;
    char buf[];
};
```

`buf` 문자 배열은 실제 문자열을 저장합니다.

`len` 필드는 `buf`의 길이를 저장합니다. 이렇게 하면 Redis 문자열의 길이를 얻는 것이 O(1) 작업이 됩니다.

`free` 필드는 사용할 수 있는 추가 바이트 수를 저장합니다.

`len` 필드와 `free` 필드는 함께 `buf` 문자 배열의 메타데이터를 담는 것으로 생각할 수 있습니다.

Redis 문자열 만들기
---

`sds.h`에는 문자 포인터의 동의어로 `sds`라는 새로운 데이터 타입이 정의되어 있습니다.

```
typedef char *sds;
```

`sds.c`에 정의된 `sdsnewlen` 함수는 새로운 Redis 문자열을 만듭니다.

```
sds sdsnewlen(const void *init, size_t initlen) {
    struct sdshdr *sh;

    sh = zmalloc(sizeof(struct sdshdr)+initlen+1);
#ifdef SDS_ABORT_ON_OOM
    if (sh == NULL) sdsOomAbort();
#else
    if (sh == NULL) return NULL;
#endif
    sh->len = initlen;
    sh->free = 0;
    if (initlen) {
        if (init) memcpy(sh->buf, init, initlen);
        else memset(sh->buf,0,initlen);
    }
    sh->buf[initlen] = '\0';
    return (char*)sh->buf;
}
```

Redis 문자열은 `struct sdshdr` 타입의 변수라는 점을 기억하세요. 그런데 `sdsnewlen`은 문자 포인터를 반환합니다!!

이것은 요령이며 설명이 좀 필요합니다.

아래와 같이 `sdsnewlen`을 사용하여 Redis 문자열을 만든다고 가정하겠습니다.

```
sdsnewlen("redis", 5);
```

이는 `struct sdshdr` 타입의 새 변수를 만들며, `buf` 문자 배열뿐만 아니라 `len`과 `free` 필드에 대한 메모리도 할당합니다.

```
sh = zmalloc(sizeof(struct sdshdr)+initlen+1); // initlen is length of init argument.
```

`sdsnewlen`이 Redis 문자열을 성공적으로 만들고 나면 결과는 다음과 비슷합니다.

```
-----------
|5|0|redis|
-----------
^   ^
sh  sh->buf
```

`sdsnewlen`은 호출자에게 `sh->buf`를 반환합니다.

`sh`가 가리키는 Redis 문자열을 해제해야 한다면 어떻게 할까요?

`sh` 포인터가 필요하지만 `sh->buf` 포인터만 가지고 있습니다.

`sh->buf`에서 `sh` 포인터를 얻을 수 있을까요?

네. 포인터 연산을 사용하면 됩니다. 위의 ASCII 아트에서 `sh->buf`에서 long 두 개의 크기를 빼면 `sh` 포인터를 얻는다는 점에 주목하세요.

long 두 개의 `sizeof`는 마침 `struct sdshdr`의 크기와 같습니다.

`sdslen` 함수를 보면 이 요령이 어떻게 동작하는지 알 수 있습니다.

```
size_t sdslen(const sds s) {
    struct sdshdr *sh = (void*) (s-(sizeof(struct sdshdr)));
    return sh->len;
}
```

이 요령을 알면 `sds.c`의 나머지 함수를 쉽게 살펴볼 수 있습니다.

Redis 문자열 구현은 문자 포인터만 받는 인터페이스 뒤에 숨겨져 있습니다. Redis 문자열의 사용자는 구현 방식에 신경 쓸 필요가 없으며 Redis 문자열을 문자 포인터로 다룰 수 있습니다.
