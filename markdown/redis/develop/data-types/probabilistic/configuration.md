<!-- 원문: https://redis.io/docs/latest/develop/data-types/probabilistic/configuration/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 구성 매개변수

Redis 확률적 데이터 구조는 여러 구성 매개변수를 지원합니다.

!!! note "참고"

    Redis Open Source의 Redis 8(Redis 8)부터 확률적 데이터 구조의 구성 매개변수는 다음과 같은 방법으로 설정합니다.

    - 로드할 때 `redis.conf` 파일을 통해 설정합니다.
    - 실행 중에(해당하는 경우) [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/) 명령을 사용하여 설정합니다.

    또한 Redis 8은 확률적 데이터 구조의 구성 매개변수를 다른 구성 매개변수와 똑같이 영속화합니다(예: [`CONFIG REWRITE`](https://redis.io/docs/latest/commands/config-rewrite/) 명령 사용).

## Redis 확률적 데이터 구조 구성 매개변수

다음 표는 실행 중에 설정할 수 있는 블룸 필터 구성 매개변수와 Redis Software 및 Redis Cloud와의 호환성을 요약합니다.

| 매개변수 이름<br />(버전 < 8.0) | 매개변수 이름<br />(버전 &#8805; 8.0) | 실행 중 설정 | Redis<br />Software | Redis<br />Cloud |
| :------- | :------- | :------- | :------- | :------- |
| ERROR_RATE         | [bf-error-rate](#bf-error-rate)             | ✅ | <span title="Supported">&#x2705; 지원</span><br /><span><br /></span> | <span title="Supported">&#x2705; Flexible & Annual</span><br /><span title="Not supported"><nobr>&#x274c; Free & Fixed</nobr></span> |
|                    | [bf-expansion-factor](#bf-expansion-factor) | ✅ |||
| INITIAL_SIZE       | [bf-initial-size](#bf-initial-size)         | ✅ | <span title="Supported">&#x2705; 지원</span><br /><span><br /></span> | <span title="Supported">&#x2705; Flexible & Annual</span><br /><span title="Not supported"><nobr>&#x274c; Free & Fixed</nobr></span> |

다음 표는 실행 중에 설정할 수 있는 쿠쿠 필터 구성 매개변수와 Redis Software 및 Redis Cloud와의 호환성을 요약합니다.

| 매개변수 이름<br />(버전 < 8.0) | 매개변수 이름<br />(버전 &#8805; 8.0) | 실행 중 설정 | Redis<br />Software | Redis<br />Cloud |
| :------- | :------- | :------- | :------- | :------- |
|                    | [cf-bucket-size](#cf-bucket-size)           | ✅ |||
|                    | [cf-initial-size](#cf-initial-size)         | ✅ |||
|                    | [cf-expansion-factor](#cf-expansion-factor) | ✅ |||
| CF_MAX_EXPANSIONS  | [cf-max-expansions](#cf-max-expansions)     | ✅ | <span title="Supported">&#x2705; 지원</span><br /><span><br /></span> | <span title="Supported">&#x2705; Flexible & Annual</span><br /><span title="Not supported"><nobr>&#x274c; Free & Fixed</nobr></span> |
|                    | [cf-max-iterations](#cf-max-iterations)     | ✅ |||

!!! note "참고"

    Redis Open Source 8.0 미만 버전의 매개변수 이름은 더 이상 사용이 권장되지 않지만 Redis 8에서도 계속 지원됩니다.

[Redis 구성](../../../operate/oss_and_stack/management/config.md)도 참고하세요.

---

!!! warning "경고"

    필터의 크기는 항상 예상 용량과 원하는 오류율에 맞춰 정해야 합니다. 기본값으로 `INSERT` 계열 명령을 사용하는 것은 작은 필터가 많이 있고 대부분이 기본 크기 정도에 머물 것으로 예상되는 경우로 한정해야 합니다. 의도한 용도에 맞게 필터를 최적화하지 않으면 성능과 메모리 효율이 떨어집니다.

## 블룸 필터의 기본 매개변수

### bf-error-rate

블룸 필터의 기본 거짓 양성률입니다.

타입: double

유효 범위: `(0 .. 1)`. 유효 범위는 `(0 .. 1)`(거짓 양성률 `> 0%`에서 `< 100%`에 해당)이지만 `0.25`보다 큰 값은 모두 `0.25`로 처리됩니다.

기본값: `0.01`

### bf-expansion-factor

v8.0.0에서 추가되었습니다.

블룸 필터의 확장 계수입니다.

타입: integer

유효 범위: `[0 .. 32768]`.

기본값: `2`

### bf-initial-size

블룸 필터의 초기 용량입니다.

타입: integer

유효 범위: `[1 .. 1048576]`

기본값: `100`

## 쿠쿠 필터의 기본 매개변수

### cf-bucket-size

v8.0.0에서 추가되었습니다.

각 쿠쿠 필터 버킷의 항목 수입니다.

타입: integer

유효 범위: `[1 .. 255]`

기본값: `2`

### cf-initial-size

v8.0.0에서 추가되었습니다.

쿠쿠 필터의 초기 용량입니다.

타입: integer

유효 범위: `[2*cf-bucket-size .. 1048576]`

기본값: `1024`

### cf-expansion-factor

v8.0.0에서 추가되었습니다.

쿠쿠 필터의 확장 계수입니다.

타입: integer

유효 범위: `[0 .. 32768]`

기본값: `1`

### cf-max-expansions

쿠쿠 필터의 최대 확장 횟수입니다.

타입: integer

유효 범위: `[1 .. 65535]`

기본값: `32`

### cf-max-iterations

v8.0.0에서 추가되었습니다

쿠쿠 필터의 최대 반복 횟수입니다.

타입: integer

유효 범위: `[1 .. 65535]`

기본값: `20`

## 모듈을 로드할 때 구성 매개변수 설정하기(더 이상 사용되지 않음)

이 방법들은 Redis 8부터 더 이상 사용이 권장되지 않습니다.

로드할 때 구성 매개변수를 설정하려면 명령줄에서 서버를 시작할 때 `--loadmodule` 인수 뒤에, 또는 Redis 구성 파일의 `loadmodule` 지시문 뒤에 인수를 덧붙입니다. 예를 들면 다음과 같습니다.

[redis.conf](../../../operate/oss_and_stack/management/config.md)에서는 다음과 같습니다.

```sh
loadmodule ./redisbloom.so [OPT VAL]...
```

[Redis CLI](https://redis.io/docs/latest/develop/tools/cli/)에서 [MODULE LOAD](https://redis.io/docs/latest/commands/module-load/) 명령을 사용하는 방법은 다음과 같습니다.

```
127.0.0.6379> MODULE LOAD redisbloom.so [OPT VAL]...
```

명령줄에서는 다음과 같습니다.

```sh
$ redis-server --loadmodule ./redisbloom.so [OPT VAL]...
```
