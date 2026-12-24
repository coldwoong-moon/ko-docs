<!-- 원문: https://docs.docker.com/reference/compose-file/merge/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose 파일 병합하기

Compose를 사용하면 여러 Compose 파일로 Compose 애플리케이션 모델을 정의할 수 있습니다. 이때 Compose는 특정 규칙에 따라 Compose 파일을 병합합니다.

이 규칙은 아래와 같습니다.

## 매핑

YAML `mapping`은 누락된 항목을 추가하고 충돌하는 항목을 병합하는 방식으로 병합됩니다.

다음 예의 YAML 트리를 병합합니다.

```yaml
services:
  foo:
    key1: value1
    key2: value2
```

```yaml
services:
  foo:
    key2: VALUE
    key3: value3
```

결과는 다음 YAML 트리와 같은 Compose 애플리케이션 모델입니다.

```yaml
services:
  foo:
    key1: value1
    key2: VALUE
    key3: value3
```

## 시퀀스

YAML `sequence`는 재정의하는 Compose 파일의 값을 이전 파일의 값에 덧붙이는 방식으로 병합됩니다.

다음 예의 YAML 트리를 병합합니다.

```yaml
services:
  foo:
    DNS:
      - 1.1.1.1
```

```yaml
services:
  foo:
    DNS: 
      - 8.8.8.8
```

결과는 다음 YAML 트리와 같은 Compose 애플리케이션 모델입니다.

```yaml
services:
  foo:
    DNS:
      - 1.1.1.1
      - 8.8.8.8
```

## 예외

### 셸 명령

서비스 속성 [command](container-spec.md#command), [entrypoint](container-spec.md#entrypoint), [healthcheck: `test`](workload-spec.md#healthcheck)를 사용하는 Compose 파일을 병합할 때 값은 덧붙여지지 않고 가장 마지막 Compose 파일로 재정의됩니다.

다음 예의 YAML 트리를 병합합니다.

```yaml
services:
  foo:
    command: ["echo", "foo"]
```

```yaml
services:
  foo:
    command: ["echo", "bar"]
```

결과는 다음 YAML 트리와 같은 Compose 애플리케이션 모델입니다.

```yaml
services:
  foo:
    command: ["echo", "bar"]
```

### 고유 자원

서비스 속성 [ports](workload-spec.md#ports), [volumes](container-spec.md#volumes), [secrets](container-spec.md#secrets), [configs](container-spec.md#configs)에 적용됩니다. 이런 유형은 Compose 파일에서 시퀀스로 모델링되지만 특별한 고유성 요구 사항이 있습니다.

| 속성   | 고유 키               |
|-------------|--------------------------|
| volumes     |  target                  |
| secrets     |  target                  |
| configs     |  target                  |
| ports       |  {ip, target, published, protocol}   |

Compose 파일을 병합할 때 Compose는 고유성 제약 조건을 어기지 않는 새 항목은 덧붙이고 고유 키를 공유하는 항목은 병합합니다.

다음 예의 YAML 트리를 병합합니다.

```yaml
services:
  foo:
    volumes:
      - foo:/work
```

```yaml
services:
  foo:
    volumes:
      - bar:/work
```

결과는 다음 YAML 트리와 같은 Compose 애플리케이션 모델입니다.

```yaml
services:
  foo:
    volumes:
      - bar:/work
```

### 값 재설정하기

앞에서 설명한 메커니즘 외에 재정의 Compose 파일을 사용해 애플리케이션 모델에서 요소를 제거할 수도 있습니다. 이를 위해 사용자 지정 [YAML 태그](https://yaml.org/spec/1.2.2/#24-tags) `!reset`을 설정해 재정의되는 Compose 파일이 설정한 값을 재정의할 수 있습니다. 속성에 유효한 값을 제공해야 하지만 그 값은 무시되며, 대상 속성은 유형의 기본값이나 `null`로 설정됩니다.

가독성을 위해 속성 값을 명시적으로 null(`null`)이나 빈 배열 `[]`로 설정해(`!reset null` 또는 `!reset []`) 결과 속성이 지워진다는 것을 분명히 하는 것이 좋습니다.

기본 `compose.yaml` 파일은 다음과 같습니다.

```yaml
services:
  app:
    image: myapp
    ports:
      - "8080:80" 
    environment:
      FOO: BAR           
```

`compose.override.yaml` 파일은 다음과 같습니다.

```yaml
services:
  app:
    image: myapp
    ports: !reset []
    environment:
      FOO: !reset null
```

결과는 다음과 같습니다.

```yaml
services:
  app:
    image: myapp
```

### 값 대체하기

`!reset`을 사용하면 재정의 파일로 Compose 파일에서 선언을 제거할 수 있지만, `!override`를 사용하면 표준 병합 규칙을 우회해 속성을 완전히 대체할 수 있습니다. 일반적인 예는 같은 이름을 사용하면서 다른 모델에 의존하도록 자원 정의를 완전히 대체하는 것입니다.

기본 `compose.yaml` 파일은 다음과 같습니다.

```yaml
services:
  app:
    image: myapp
    ports:
      - "8080:80"
```

원래 포트를 제거하고 새 포트를 노출하려면 다음 재정의 파일을 사용합니다.

```yaml
services:
  app:
    ports: !override
      - "8443:443" 
```

결과는 다음과 같습니다.

```yaml
services:
  app:
    image: myapp
    ports:
      - "8443:443" 
```

`!override`를 사용하지 않았다면 [위에 설명한 병합 규칙](#sequence)에 따라 `8080:80`과 `8443:443`이 모두 노출되었을 것입니다.

## 추가 자료

병합을 사용해 복합 Compose 파일을 만드는 방법에 대한 자세한 내용은 [여러 Compose 파일 사용하기](../../compose/how-tos/multiple-compose-files/index.md)를 참고하세요.
