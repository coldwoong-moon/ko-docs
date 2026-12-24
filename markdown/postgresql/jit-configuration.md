<!-- 원문: https://www.postgresql.org/docs/19/jit-configuration.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 30.3. 구성 {#JIT-CONFIGURATION}

구성 변수 [jit](runtime-config-query.md#GUC-JIT)는 JIT 컴파일을 활성화할지 비활성화할지 결정합니다. 활성화되어 있으면 구성 변수 [jit_above_cost](runtime-config-query.md#GUC-JIT-ABOVE-COST), [jit_inline_above_cost](runtime-config-query.md#GUC-JIT-INLINE-ABOVE-COST), [jit_optimize_above_cost](runtime-config-query.md#GUC-JIT-OPTIMIZE-ABOVE-COST)가 쿼리에 대해 JIT 컴파일을 수행할지와 그렇게 하는 데 얼마나 많은 노력을 들일지 결정합니다.

[jit_provider](runtime-config-client.md#GUC-JIT-PROVIDER)는 어떤 JIT 구현을 사용할지 결정합니다. 변경해야 하는 경우는 드뭅니다. [30.4.2절](jit-extensibility.md#JIT-PLUGGABLE)을 참고하세요.

[19.17절](runtime-config-developer.md)에서 설명하는 대로, 개발과 디버깅 목적의 몇 가지 추가 구성 매개변수가 있습니다.
