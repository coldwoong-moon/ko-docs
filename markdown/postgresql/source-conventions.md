<!-- 원문: https://www.postgresql.org/docs/19/source-conventions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 55.4. 기타 코딩 규칙 {#SOURCE-CONVENTIONS}

## C 표준 {#SOURCE-CONVENTIONS-C-STANDARD}

PostgreSQL의 코드는 C11 표준에서 사용할 수 있는 언어 기능에만 의존해야 합니다. 즉, 표준을 준수하는 C11 컴파일러는 적어도 플랫폼에 의존하는 몇몇 부분을 제외하고는 postgres를 컴파일할 수 있어야 합니다.

C11 표준에 포함된 몇 가지 기능은 현재 코어 PostgreSQL 코드에서 사용할 수 없습니다. 현재 여기에는 가변 길이 배열, 선언과 코드의 혼용, `//` 주석, 범용 문자 이름이 포함됩니다. 그 이유에는 이식성과 역사적 관행이 있습니다.

폴백을 제공한다면 C 표준의 이후 개정판에 있는 기능이나 컴파일러별 기능을 사용할 수 있습니다.

예를 들어 `typeof()`와 `__builtin_constant_p`는 각각 C 표준의 더 새로운 개정판과 GCC 확장에서 온 것이지만 현재 사용하고 있습니다. 사용할 수 없는 환경에서는 사용하지 않습니다.

## 함수형 매크로와 인라인 함수 {#SOURCE-CONVENTIONS-MACROS-INLINE}

인수가 있는 매크로와 `static inline` 함수를 모두 사용할 수 있습니다. 예를 들어 다음 경우처럼 매크로로 작성하면 여러 번 평가되는 위험이 있거나,

```text
#define Max(x, y)       ((x) > (y) ? (x) : (y))
```

매크로가 매우 길어질 때는 후자가 더 좋습니다. 그 밖의 경우에는 매크로만 사용할 수 있거나 적어도 매크로를 사용하는 편이 더 쉽습니다. 예를 들어 다양한 타입의 표현식을 매크로에 전달해야 하는 경우입니다.

인라인 함수의 정의가 백엔드의 일부로만 사용할 수 있는 심벌(즉, 변수, 함수)을 참조할 때, 프런트엔드 코드에서 포함하면 그 함수가 보이지 않아야 합니다.

```text
#ifndef FRONTEND
static inline MemoryContext
MemoryContextSwitchTo(MemoryContext context)
{
    MemoryContext old = CurrentMemoryContext;

    CurrentMemoryContext = context;
    return old;
}
#endif   /* FRONTEND */
```

이 예제에서는 백엔드에서만 사용할 수 있는 `CurrentMemoryContext`를 참조하므로 `#ifndef FRONTEND`로 함수를 숨깁니다. 이 규칙이 있는 이유는 일부 컴파일러가 인라인 함수를 사용하지 않더라도 그 안에 포함된 심벌에 대한 참조를 생성하기 때문입니다.

## 시그널 핸들러 작성하기 {#SOURCE-CONVENTIONS-SIGNAL-HANDLERS}

시그널 핸들러 안에서 실행하기에 적합하려면 코드를 매우 신중하게 작성해야 합니다. 근본적인 문제는 차단하지 않는 한 시그널 핸들러가 언제든지 코드를 중단시킬 수 있다는 것입니다. 시그널 핸들러 안의 코드가 바깥의 코드와 같은 상태를 사용하면 혼란이 일어날 수 있습니다. 예를 들어 중단된 코드가 이미 보유하고 있는 잠금을 시그널 핸들러가 획득하려고 하면 어떻게 될지 생각해 보세요.

특별한 조치가 없다면 시그널 핸들러의 코드는 (POSIX에 정의된) 비동기 시그널 안전 함수만 호출하고 `volatile sig_atomic_t` 타입의 변수에만 접근할 수 있습니다. `postgres`의 몇몇 함수도 시그널에 안전한 것으로 간주되며, 그중 중요한 것은 `SetLatch()`입니다.

대부분의 경우 시그널 핸들러는 시그널이 도착했음을 기록하고 래치를 사용하여 핸들러 밖에서 실행되는 코드를 깨우는 것 이상의 일을 하지 않아야 합니다. 이러한 핸들러의 예는 다음과 같습니다.

```text
static void
handle_sighup(SIGNAL_ARGS)
{
    got_SIGHUP = true;
    SetLatch(MyLatch);
}
```

## 함수 포인터 호출하기 {#SOURCE-CONVENTIONS-FUNCTION-POINTERS}

명확성을 위해, 포인터가 단순 변수이면 그 포인터가 가리키는 함수를 호출할 때 함수 포인터를 명시적으로 역참조하는 것이 좋습니다. 예를 들면 다음과 같습니다.

```text
(*emit_log_hook) (edata);
```

(`emit_log_hook(edata)`도 동작하기는 합니다.) 함수 포인터가 구조체의 일부이면 추가 기호를 생략할 수 있고, 보통은 생략해야 합니다. 예를 들면 다음과 같습니다.

```text
paramInfo->paramFetch(paramInfo, paramId);
```
