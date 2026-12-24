<!-- 원문: https://www.postgresql.org/docs/19/jit-reason.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 30.1. JIT 컴파일이란? {#JIT-REASON}

JIT(Just-in-Time) 컴파일은 어떤 형태의 인터프리터 방식 프로그램 평가를 네이티브 프로그램으로 바꾸는 과정이며, 이를 런타임에 수행하는 것입니다. 예를 들어 `WHERE a.col = 3` 같은 특정 SQL 조건자를 평가하기 위해 임의의 SQL 표현식을 평가할 수 있는 범용 코드를 사용하는 대신, 그 표현식에 특화되고 CPU가 네이티브로 실행할 수 있는 함수를 생성하여 속도를 높일 수 있습니다.

PostgreSQL은 [`--with-llvm`](install-make.md#CONFIGURE-WITH-LLVM)으로 빌드되었을 때 [LLVM](https://llvm.org/)을 사용하여 JIT 컴파일을 수행하는 내장 지원을 제공합니다.

자세한 내용은 `src/backend/jit/README`를 참고하세요.

## 30.1.1. JIT로 가속되는 작업 {#JIT-ACCELERATED-OPERATIONS}

현재 PostgreSQL의 JIT 구현은 표현식 평가와 튜플 분해(deforming)의 가속을 지원합니다. 향후 다른 여러 작업도 가속될 수 있습니다.

표현식 평가는 `WHERE` 절, 대상 목록, 집계, 프로젝션을 평가하는 데 사용됩니다. 각 경우에 특화된 코드를 생성하여 가속할 수 있습니다.

튜플 분해는 디스크의 튜플([66.6.1절](https://www.postgresql.org/docs/19/storage-page-layout.html#STORAGE-TUPLE-LAYOUT) 참고)을 메모리 내 표현으로 변환하는 과정입니다. 테이블 레이아웃과 추출할 열의 수에 특화된 함수를 만들어 가속할 수 있습니다.

## 30.1.2. 인라이닝 {#JIT-INLINING}

PostgreSQL은 확장성이 매우 뛰어나며 새 데이터 타입, 함수, 연산자, 다른 데이터베이스 객체를 정의할 수 있습니다. [36장](extend.md)을 참고하세요. 실제로 내장 객체도 거의 같은 메커니즘을 사용하여 구현되어 있습니다. 이런 확장성은 함수 호출([36.3절](xfunc.md) 참고) 등으로 약간의 오버헤드를 수반합니다. 그 오버헤드를 줄이기 위해 JIT 컴파일은 작은 함수의 본문을 그 함수를 사용하는 표현식에 인라인할 수 있습니다. 그러면 오버헤드의 상당 부분을 최적화로 없앨 수 있습니다.

## 30.1.3. 최적화 {#JIT-OPTIMIZATION}

LLVM은 생성된 코드의 최적화를 지원합니다. 일부 최적화는 JIT를 사용할 때마다 수행할 만큼 비용이 적지만, 다른 최적화는 오래 실행되는 쿼리에만 이롭습니다. 최적화에 대한 자세한 내용은 [https://llvm.org/docs/Passes.html#transform-passes](https://llvm.org/docs/Passes.html#transform-passes)를 참고하세요.
