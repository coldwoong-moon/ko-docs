<!-- 원문: https://docs.docker.com/reference/compose-file/fragments/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프래그먼트

Compose에서는 내장 [YAML](https://www.yaml.org/spec/1.2/spec.html#id2765878) 기능을 사용해 Compose 파일을 더 깔끔하고 효율적으로 만들 수 있습니다. 앵커와 별칭을 사용하면 재사용할 수 있는 블록을 만들 수 있습니다. 여러 서비스에 걸친 공통 구성이 보이기 시작할 때 유용합니다. 재사용할 수 있는 블록이 있으면 실수할 가능성이 최소화됩니다.

앵커는 `&` 기호로 만듭니다. 기호 뒤에 별칭 이름이 옵니다. 나중에 `*` 기호와 함께 이 별칭을 사용해 앵커 뒤의 값을 참조할 수 있습니다. `&`와 `*` 문자와 그 뒤에 오는 별칭 이름 사이에 공백이 없어야 합니다.

하나의 Compose 파일에서 앵커와 별칭을 여러 개 사용할 수 있습니다.

## 예 1

```yml
volumes:
  db-data: &default-volume
    driver: default
  metrics: *default-volume
```

위의 예에서는 `db-data` 볼륨을 바탕으로 `default-volume` 앵커를 만듭니다. 나중에 별칭 `*default-volume`으로 재사용해 `metrics` 볼륨을 정의합니다.

앵커 해석은 [변수 보간](interpolation.md)보다 먼저 일어나므로 변수로 앵커나 별칭을 설정할 수 없습니다.

## 예 2

```yml
services:
  first:
    image: my-image:latest
    environment: &env
      - CONFIG_KEY
      - EXAMPLE_KEY
      - DEMO_VAR
  second:
    image: another-image:latest
    environment: *env
```

둘 이상의 서비스에서 사용할 앵커가 있다면 [확장](extension.md)과 함께 사용해 Compose 파일을 더 쉽게 유지 관리하세요.

## 예 3

값을 부분적으로 재정의하고 싶을 수 있습니다. Compose는 [YAML 병합 유형](https://yaml.org/type/merge.html)에 설명된 규칙을 따릅니다.

다음 예에서 `metrics` 볼륨 명세는 반복을 피하기 위해 별칭을 사용하지만 `name` 속성을 재정의합니다.

```yml
services:
  backend:
    image: example/database
    volumes:
      - db-data
      - metrics
volumes:
  db-data: &default-volume
    driver: default
    name: "data"
  metrics:
    <<: *default-volume
    name: "metrics"
```

## 예 4

앵커를 확장해 추가 값을 더할 수도 있습니다.

```yml
services:
  first:
    image: my-image:latest
    environment: &env
      FOO: BAR
      ZOT: QUIX
  second:
    image: another-image:latest
    environment:
      <<: *env
      YET_ANOTHER: VARIABLE
```

!!! note "Note"

    [YAML 병합](https://yaml.org/type/merge.html)은 매핑에만 적용되며 시퀀스에는 사용할 수 없습니다.

위의 예에서 환경 변수는 `FOO: BAR` 매핑 문법으로 선언해야 합니다. 시퀀스 문법 `- FOO=BAR`는 프래그먼트가 관련되지 않은 경우에만 유효합니다.
