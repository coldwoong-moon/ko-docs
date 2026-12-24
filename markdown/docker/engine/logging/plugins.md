<!-- 원문: https://docs.docker.com/engine/logging/plugins/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로깅 드라이버 플러그인 사용하기

Docker 로깅 플러그인을 사용하면 Docker의 로깅 기능을 [내장 로깅 드라이버](configure.md) 이상으로 확장하고 사용자 지정할 수 있습니다. 로깅 서비스 제공자는 [자체 플러그인을 구현](https://docs.docker.com/engine/extend/plugins_logging/)해 Docker Hub나 비공개 레지스트리에서 사용할 수 있게 할 수 있습니다. 이 주제에서는 그 로깅 서비스의 사용자가 플러그인을 사용하도록 Docker를 구성하는 방법을 보여 줍니다.

## 로깅 드라이버 플러그인 설치하기

로깅 드라이버 플러그인을 설치하려면 플러그인 개발자가 제공한 정보를 사용해 `docker plugin install <org/image>`를 사용합니다.

`docker plugin ls`로 설치된 모든 플러그인을 나열할 수 있고, `docker inspect`로 특정 플러그인을 검사할 수 있습니다.

## 플러그인을 기본 로깅 드라이버로 구성하기

플러그인을 설치하면 [로깅 개요](configure.md#configure-the-default-logging-driver)에 자세히 설명된 대로 플러그인 이름을 `daemon.json`의 `log-driver` 키 값으로 설정해 Docker 데몬이 기본값으로 사용하도록 구성할 수 있습니다. 로깅 드라이버가 추가 옵션을 지원하면 같은 파일에서 `log-opts` 배열의 값으로 설정할 수 있습니다.

## 플러그인을 로깅 드라이버로 사용하도록 컨테이너 구성하기

플러그인을 설치한 뒤 [로깅 개요](configure.md#configure-the-logging-driver-for-a-container)에 자세히 설명된 대로 `docker run`에 `--log-driver` 플래그를 지정해 컨테이너가 플러그인을 로깅 드라이버로 사용하도록 구성할 수 있습니다. 로깅 드라이버가 추가 옵션을 지원하면 옵션 이름을 키로, 옵션 값을 값으로 하는 하나 이상의 `--log-opt` 플래그로 지정할 수 있습니다.
