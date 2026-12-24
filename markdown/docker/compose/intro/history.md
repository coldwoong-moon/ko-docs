<!-- 원문: https://docs.docker.com/compose/intro/history/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose의 역사와 발전

이 페이지에서는 다음을 다룹니다.

- Docker Compose CLI 개발의 간략한 역사
- Compose v1, v2, v5를 구성하는 메이저 버전과 파일 형식에 대한 명확한 설명
- Compose v1, v2, v5의 주요 차이점

## 소개

![Compose v1, Compose v2, Compose v5의 주요 차이점을 보여 주는 그림](../../../../docker/compose/images/v1-versus-v2-versus-v5.png.webp)

위의 다이어그램은 Docker Compose v1, v2, v5의 핵심 차이점을 보여 줍니다. 현재 지원되는 Docker Compose CLI 버전은 Compose v2와 Compose v5이며, 둘 다 [Compose 명세](../../reference/compose-file/index.md)로 정의됩니다.

이 다이어그램은 파일 형식, 명령줄 문법, 지원되는 최상위 요소를 개략적으로 비교합니다. 다음 절에서 더 자세히 다룹니다.

### Docker Compose CLI 버전 관리

Compose v1은 2014년에 처음 릴리스되었습니다. Python으로 작성되었으며 `docker-compose`로 호출합니다. 일반적으로 Compose v1 프로젝트는 `compose.yaml` 파일에 최상위 `version` 요소를 포함하며, 그 값은 `2.0`부터 `3.8`까지로 특정 [파일 형식](#compose-file-format-versioning)을 가리킵니다.

2020년에 발표된 Compose v2는 Go로 작성되었으며 `docker compose`로 호출합니다. v1과 달리 Compose v2는 `compose.yaml` 파일의 최상위 `version` 요소를 무시하고 전적으로 Compose 명세에 따라 파일을 해석합니다.

2025년에 릴리스된 Compose v5는 기능적으로 Compose v2와 같습니다. 가장 큰 차이는 공식 [Go SDK](../compose-sdk.md)의 도입입니다. 이 SDK는 Compose 기능을 애플리케이션에 직접 통합할 수 있는 포괄적인 API를 제공하므로, Compose CLI에 의존하지 않고 다중 컨테이너 환경을 로드하고, 검증하고, 관리할 수 있습니다. "v2"와 "v3"로 표시된 레거시 Compose 파일 형식과의 혼동을 피하기 위해 버전을 v5로 바로 올렸습니다.

### Compose 파일 형식 버전 관리

Docker Compose CLI는 특정 파일 형식으로 정의됩니다.

Compose v1용으로 Compose 파일 형식의 메이저 버전 세 개가 릴리스되었습니다.

- 2014년 Compose 1.0.0과 함께 Compose 파일 형식 1
- 2016년 Compose 1.6.0과 함께 Compose 파일 형식 2.x
- 2017년 Compose 1.10.0과 함께 Compose 파일 형식 3.x

Compose 파일 형식 1은 최상위 `services` 키가 없으므로 이후의 모든 형식과 크게 다릅니다. 과거에 사용하던 형식이며, 이 형식으로 작성된 파일은 Compose v2나 v5에서 실행되지 않습니다.

Compose 파일 형식 2.x와 3.x는 서로 매우 비슷하지만, 후자는 Swarm 배포를 대상으로 하는 새로운 옵션을 많이 도입했습니다.

Compose CLI 버전, Compose 파일 형식 버전, Swarm 모드 사용 여부에 따른 기능 동등성을 둘러싼 혼란을 해소하기 위해 파일 형식 2.x와 3.x는 [Compose 명세](../../reference/compose-file/index.md)로 병합되었습니다.

Compose v2와 v5는 프로젝트 정의에 Compose 명세를 사용합니다. 이전 파일 형식과 달리 Compose 명세는 계속 갱신되며 최상위 `version` 요소를 선택 사항으로 만듭니다. Compose v2와 v5는 선택적 명세인 [Deploy](../../reference/compose-file/deploy.md), [Develop](../../reference/compose-file/develop.md), [Build](../../reference/compose-file/build.md)도 사용합니다.

마이그레이션을 쉽게 하기 위해 Compose v2와 v5는 Compose 파일 형식 2.x/3.x와 Compose 명세 사이에 사용 중단되거나 바뀐 특정 요소에 대해 하위 호환성을 제공합니다.

## 다음 단계

- [Compose의 동작 방식](compose-application-model.md)
- [Compose 명세 레퍼런스](../../reference/compose-file/index.md)
