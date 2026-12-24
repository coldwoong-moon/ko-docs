<!-- 원문: https://docs.docker.com/reference/compose-file/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose 파일 레퍼런스

> **Docker Compose가 처음인가요?**
>
> [Docker Compose의 핵심 기능과 사용 사례](../../compose/intro/features-uses.md)에 대한 정보를 더 찾아보거나 [빠른 시작 가이드](../../compose/gettingstarted.md)를 따라 해 보세요.

Compose 명세는 Compose 파일 형식의 최신 권장 버전입니다. Docker 애플리케이션의 서비스, 네트워크, 볼륨 등을 구성하는 데 사용하는 [Compose 파일](../../compose/intro/compose-application-model.md)을 정의하도록 도와줍니다.

Compose 파일 형식의 레거시 버전 2.x와 3.x는 Compose 명세로 병합되었습니다. 이 명세는 Docker Compose CLI 버전 1.27.0 이상(Compose v2라고도 함)에 구현되어 있습니다.

Docker Docs의 Compose 명세는 Docker Compose 구현입니다. 자체 버전의 Compose 명세를 구현하려면 [Compose 명세 저장소](https://github.com/compose-spec/compose-spec)를 참고하세요.

다음 링크를 사용해 Compose 명세의 주요 절로 이동하세요.

- [services 최상위 요소](services.md): Compose의 모든 services 속성을 살펴봅니다.
- [컨테이너 명세](container-spec.md): 서비스, 작업, 초기화 컨테이너가 공유하는 속성을 찾아봅니다.
- [워크로드 명세](workload-spec.md): 서비스와 작업이 공유하는 속성을 찾아봅니다.
- [networks 최상위 요소](networks.md): Compose의 모든 networks 속성을 찾아봅니다.
- [volumes 최상위 요소](volumes.md): Compose의 모든 volumes 속성을 살펴봅니다.
- [include 최상위 요소](include.md): 다른 Compose 파일을 포함해 Compose 구성을 재사용하고 모듈화합니다.
- [configs 최상위 요소](configs.md): Compose의 configs에 대해 알아봅니다.
- [secrets 최상위 요소](secrets.md): Compose의 시크릿에 대해 알아봅니다.
- [jobs 최상위 요소](jobs.md): 필요할 때 또는 일정에 따라 컨테이너를 완료될 때까지 실행합니다.
