<!-- 원문: https://www.postgresql.org/docs/19/jit-extensibility.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 30.4. 확장성 {#JIT-EXTENSIBILITY}

## 30.4.1. 확장을 위한 인라이닝 지원 {#JIT-EXTENSIBILITY-BITCODE}

PostgreSQL의 JIT 구현은 `C`와 `internal` 타입 함수의 본문과, 그런 함수에 기반한 연산자를 인라인할 수 있습니다. 확장의 함수에 대해 그렇게 하려면 그 함수의 정의를 사용할 수 있게 해야 합니다. LLVM JIT 지원으로 컴파일된 서버에 대해 [PGXS](extend-pgxs.md)를 사용하여 확장을 빌드하면 관련 파일이 자동으로 빌드되고 설치됩니다.

관련 파일은 `$pkglibdir/bitcode/$extension/`에, 그 요약은 `$pkglibdir/bitcode/$extension.index.bc`에 설치해야 합니다. 여기서 `$pkglibdir`는 `pg_config --pkglibdir`가 반환하는 디렉터리이고, `$extension`은 확장의 공유 라이브러리의 기본 이름입니다.

!!! note "Note"

    PostgreSQL 자체에 내장된 함수의 비트코드는 `$pkglibdir/bitcode/postgres`에 설치됩니다.

## 30.4.2. 플러그형 JIT 제공자 {#JIT-PLUGGABLE}

PostgreSQL은 LLVM에 기반한 JIT 구현을 제공합니다. JIT 제공자의 인터페이스는 플러그형이며 다시 컴파일하지 않고도 제공자를 변경할 수 있습니다(단, 현재 빌드 과정은 LLVM용 인라이닝 지원 데이터만 제공합니다). 활성 제공자는 [jit_provider](runtime-config-client.md#GUC-JIT-PROVIDER) 설정을 통해 선택합니다.

### 30.4.2.1. JIT 제공자 인터페이스 {#JIT-PLUGGABLE-PROVIDER-INTERFACE}

JIT 제공자는 이름을 지정한 공유 라이브러리를 동적으로 로드하여 로드합니다. 라이브러리를 찾는 데는 일반 라이브러리 검색 경로를 사용합니다. 필요한 JIT 제공자 콜백을 제공하고 라이브러리가 실제로 JIT 제공자임을 나타내려면, 라이브러리가 `_PG_jit_provider_init`이라는 C 함수를 제공해야 합니다. 이 함수에는 개별 동작의 콜백 함수 포인터로 채워야 하는 구조체가 전달됩니다.

```text
struct JitProviderCallbacks
{
    JitProviderResetAfterErrorCB reset_after_error;
    JitProviderReleaseContextCB release_context;
    JitProviderCompileExprCB compile_expr;
};

extern void _PG_jit_provider_init(JitProviderCallbacks *cb);
```
