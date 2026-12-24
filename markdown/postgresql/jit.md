<!-- 원문: https://www.postgresql.org/docs/19/jit.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 30장. JIT(Just-in-Time) 컴파일 {#JIT}

이 장에서는 JIT(Just-in-Time) 컴파일이 무엇인지와 PostgreSQL에서 구성하는 방법을 설명합니다.

**목차**

-   [30.1. JIT 컴파일이란?](jit-reason.md)
    -   [30.1.1. JIT로 가속되는 작업](jit-reason.md#JIT-ACCELERATED-OPERATIONS)
    -   [30.1.2. 인라이닝](jit-reason.md#JIT-INLINING)
    -   [30.1.3. 최적화](jit-reason.md#JIT-OPTIMIZATION)
-   [30.2. 언제 JIT를 사용하는가?](jit-decision.md)
-   [30.3. 구성](jit-configuration.md)
-   [30.4. 확장성](jit-extensibility.md)
    -   [30.4.1. 확장을 위한 인라이닝 지원](jit-extensibility.md#JIT-EXTENSIBILITY-BITCODE)
    -   [30.4.2. 플러그형 JIT 제공자](jit-extensibility.md#JIT-PLUGGABLE)
