<!-- 원문: https://docs.docker.com/reference/compose-file/extension/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장

확장을 사용하면 Compose 파일을 더 효율적이고 유지 관리하기 쉽게 만들 수 있습니다.

재사용하려는 구성을 모듈화하려면 최상위 요소에 `x-` 접두사를 사용합니다. Compose는 `x-`로 시작하는 모든 필드를 무시합니다. 이것은 Compose가 인식할 수 없는 필드를 조용히 무시하는 유일한 예외입니다.

확장은 [앵커와 별칭](fragments.md)과 함께 사용할 수도 있습니다.

사용자 정의 키가 예상되지 않는 Compose 파일의 모든 구조 안에서도 사용할 수 있습니다. 브라우저가 [사용자 지정 CSS 기능](https://www.w3.org/TR/2011/REC-CSS2-20110607/syndata.html#vendor-keywords)에 대한 지원을 추가하는 것과 같은 방식으로, Compose는 이를 사용해 실험적 기능을 활성화합니다.

## 예 1

```yml
x-custom:
  foo:
    - bar
    - zot

services:
  webapp:
    image: example/webapp
    x-foo: bar
```

```yml
service:
  backend:
    deploy:
      placement:
        x-aws-role: "arn:aws:iam::XXXXXXXXXXXX:role/foo"
        x-aws-region: "eu-west-3"
        x-azure-region: "france-central"
```

## 예 2

```yml
x-env: &env
  environment:
    - CONFIG_KEY
    - EXAMPLE_KEY
 
services:
  first:
    <<: *env
    image: my-image:latest
  second:
    <<: *env
    image: another-image:latest
```

이 예에서 환경 변수는 어느 서비스에도 속하지 않습니다. `x-env` 확장 필드로 완전히 분리되었습니다. 이렇게 하면 environment 필드가 들어 있는 새 노드가 정의됩니다. `&env` YAML 앵커를 사용하므로 두 서비스 모두 확장 필드의 값을 `*env`로 참조할 수 있습니다.

## 예 3

```yml
x-function: &function
 labels:
   function: "true"
 depends_on:
   - gateway
 networks:
   - functions
 deploy:
   placement:
     constraints:
       - 'node.platform.os == linux'
services:
 # Node.js gives OS info about the node (Host)
 nodeinfo:
   <<: *function
   image: functions/nodeinfo:latest
   environment:
     no_proxy: "gateway"
     https_proxy: $https_proxy
 # Uses `cat` to echo back response, fastest function to execute.
 echoit:
   <<: *function
   image: functions/alpine:health
   environment:
     fprocess: "cat"
     no_proxy: "gateway"
     https_proxy: $https_proxy
```

`nodeinfo`와 `echoit` 서비스는 모두 `&function` 앵커를 통해 `x-function` 확장을 포함한 다음 각자의 이미지와 환경을 설정합니다.

## 예 4

[YAML 병합](https://yaml.org/type/merge.html)을 사용하면 여러 확장을 사용하고 특정 필요에 맞게 추가 속성을 공유하고 재정의할 수도 있습니다.

```yml
x-environment: &default-environment
  FOO: BAR
  ZOT: QUIX
x-keys: &keys
  KEY: VALUE
services:
  frontend:
    image: example/webapp
    environment: 
      << : [*default-environment, *keys]
      YET_ANOTHER: VARIABLE
```

!!! note "Note"

    [YAML 병합](https://yaml.org/type/merge.html)은 매핑에만 적용되며 시퀀스에는 사용할 수 없습니다.

    위의 예에서 환경 변수는 `FOO: BAR` 매핑 문법으로 선언되었습니다. 시퀀스 문법 `- FOO=BAR`는 프래그먼트가 관련되지 않은 경우에만 유효합니다.

## 참고용 역사 정보

이 절은 참고용입니다. 작성 시점에 존재하는 것으로 알려진 접두사는 다음과 같습니다.

| 접두사     | 공급업체/조직 |
| ---------- | ------------------- |
| docker     | Docker              |
| kubernetes | Kubernetes          |

## 바이트 값 지정하기

값은 `{amount}{byte unit}` 형식의 문자열로 바이트 값을 표현합니다. 지원되는 단위는 `b`(바이트), `k` 또는 `kb`(킬로바이트), `m` 또는 `mb`(메가바이트), `g` 또는 `gb`(기가바이트)입니다.

```text
    2b
    1024kb
    2048k
    300m
    1gb
```

## 기간 지정하기

값은 `{value}{unit}` 형식의 문자열로 기간을 표현합니다. 지원되는 단위는 `us`(마이크로초), `ms`(밀리초), `s`(초), `m`(분), `h`(시간)입니다. 값은 구분자 없이 여러 값을 결합할 수 있습니다.

```text
  10ms
  40s
  1m30s
  1h5m30s20ms
```
