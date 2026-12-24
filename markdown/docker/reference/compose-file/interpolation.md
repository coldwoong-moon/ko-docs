<!-- 원문: https://docs.docker.com/reference/compose-file/interpolation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 보간

Compose 파일의 값은 변수로 설정하고 런타임에 보간할 수 있습니다. Compose 파일은 Bash와 비슷한 `${VARIABLE}` 문법을 사용합니다. `$VARIABLE`과 `${VARIABLE}` 문법을 모두 지원합니다.

중괄호가 있는 표현식에서는 다음 형식을 지원합니다.

- 직접 치환

    - `${VAR}` -> `VAR`의 값

- 기본값

    - `${VAR:-default}` -> `VAR`가 설정되어 있고 비어 있지 않으면 그 값, 그렇지 않으면 `default`
    - `${VAR-default}` -> `VAR`가 설정되어 있으면 그 값, 그렇지 않으면 `default`

- 필수 값

    - `${VAR:?error}` -> `VAR`가 설정되어 있고 비어 있지 않으면 그 값, 그렇지 않으면 오류와 함께 종료
    - `${VAR?error}` -> `VAR`가 설정되어 있으면 그 값, 그렇지 않으면 오류와 함께 종료

- 대체 값

    - `${VAR:+replacement}` -> `VAR`가 설정되어 있고 비어 있지 않으면 `replacement`, 그렇지 않으면 빈 값
    - `${VAR+replacement}` -> `VAR`가 설정되어 있으면 `replacement`, 그렇지 않으면 빈 값

보간은 중첩할 수도 있습니다.

- `${VARIABLE:-${FOO}}`
- `${VARIABLE?$FOO}`
- `${VARIABLE:-${FOO:-default}}`

`${VARIABLE/foo/bar}` 같은 다른 확장된 셸 형식 기능은 Compose에서 지원되지 않습니다.

Compose는 `$` 기호 뒤의 문자열이 유효한 변수 정의를 이루는 경우 처리합니다. 영숫자 이름(`[_a-zA-Z][_a-zA-Z0-9]*`)이거나 `${`로 시작하는 중괄호 문자열이어야 합니다. 그 밖의 경우에는 값을 보간하려고 하지 않고 그대로 유지합니다.

구성에 문자 그대로의 달러 기호가 필요하면 `$$`(이중 달러 기호)를 사용할 수 있습니다. 이렇게 하면 Compose가 값을 보간하지 않으므로 `$$`를 사용해 Compose가 처리하지 않기를 원하는 환경 변수를 참조할 수 있습니다.

```yml
web:
  build: .
  command: "$$VAR_NOT_INTERPOLATED_BY_COMPOSE"
```

Compose가 치환된 변수를 해석할 수 없고 기본값이 정의되어 있지 않으면 경고를 표시하고 변수를 빈 문자열로 치환합니다.

복잡한 요소의 간결한 문자열 표기를 포함해 Compose 파일의 모든 값은 변수 치환으로 보간할 수 있으므로, 보간은 병합하기 전에 파일별로 적용됩니다.

보간은 YAML 값에만 적용되며 키에는 적용되지 않습니다. [labels](container-spec.md#labels)나 [environment](container-spec.md#environment)처럼 키가 실제로 임의의 사용자 정의 문자열인 몇몇 위치에서 보간을 적용하려면 대체 등호 문법을 사용해야 합니다. 예를 들면 다음과 같습니다.

```yml
services:
  foo:
    labels:
      "$VAR_NOT_INTERPOLATED_BY_COMPOSE": "BAR"
```

```yml
services:
  foo:
    labels:
      - "$VAR_INTERPOLATED_BY_COMPOSE=BAR"
```
