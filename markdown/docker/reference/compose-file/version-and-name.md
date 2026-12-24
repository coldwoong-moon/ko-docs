<!-- 원문: https://docs.docker.com/reference/compose-file/version-and-name/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# version과 name 최상위 요소

## version 최상위 요소(폐기됨)

!!! important "Important"

    최상위 `version` 속성은 하위 호환성을 위해 Compose 명세에 정의되어 있습니다. 정보를 제공할 뿐이며, 사용하면 폐기되었다는 경고 메시지가 표시됩니다.

Compose는 `version` 필드와 관계없이 항상 최신 스키마를 사용해 Compose 파일을 검증합니다.

Compose는 Compose 파일을 완전히 파싱할 수 있는지 검증합니다. 일반적으로 Compose 파일이 더 새로운 버전의 명세에 정의된 필드로 작성되어 알 수 없는 필드가 있으면 경고 메시지가 표시됩니다.

## name 최상위 요소

최상위 `name` 속성은 프로젝트 이름을 명시적으로 설정하지 않았을 때 사용할 프로젝트 이름으로 Compose 명세에 정의되어 있습니다.

Compose는 이 이름을 재정의하는 방법을 제공하며, 최상위 `name` 요소가 설정되지 않았을 때 사용할 기본 프로젝트 이름을 설정합니다.

프로젝트 이름이 최상위 `name`이나 다른 사용자 지정 메커니즘으로 정의되면 [보간](interpolation.md)과 환경 변수 해석에서 `COMPOSE_PROJECT_NAME`으로 노출됩니다.

```yml
name: myapp

services:
  foo:
    image: busybox
    command: echo "I'm running ${COMPOSE_PROJECT_NAME}"
```

Compose 프로젝트의 이름을 지정하는 다른 방법에 대한 자세한 내용은 [프로젝트 이름 지정하기](../../compose/how-tos/project-name.md)를 참고하세요.
