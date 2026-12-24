<!-- 원문: https://docs.docker.com/dhi/how-to/troubleshoot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 문제 해결

이 페이지에서는 Docker Hardened Images(DHI)로 마이그레이션하거나 사용할 때 겪을 수 있는 일반적인 문제와 디버깅 기법을 다룹니다.

## 일반 디버깅

Docker Hardened Images는 최소주의와 보안을 우선하므로 셸이나 패키지 관리자 같은 많은 일반적인 디버깅 도구를 의도적으로 제외합니다. 이 때문에 위험을 늘리지 않고 직접 문제를 해결하기가 어렵습니다. 이를 해결하기 위해 [Docker Debug](../../reference/cli/docker/debug.md)를 사용할 수 있습니다. Docker Debug는 원본 이미지를 수정하지 않고 실행 중인 서비스나 이미지에 임시 디버그 컨테이너를 일시적으로 연결하는 안전한 워크플로입니다.

이 절에서는 개발 중에 Docker Hardened Images를 로컬에서 디버깅하는 방법을 보여 줍니다. Docker Debug에서 `--host` 옵션을 사용하면 원격 컨테이너도 디버깅할 수 있습니다.

### Docker Debug 사용하기

#### 1단계: Hardened Image로 컨테이너 실행하기

문제를 재현하는 DHI 기반 컨테이너로 시작합니다.

```console
$ docker run -d --name myapp dhi.io/python:3.13 python -c "import time; time.sleep(300)"
```

이 컨테이너에는 셸이나 `ps`, `top`, `cat` 같은 도구가 없습니다.

다음을 시도하면

```console
$ docker exec -it myapp sh
```

다음과 같이 표시됩니다.

```console
exec: "sh": executable file not found in $PATH
```

#### 2단계: Docker Debug로 컨테이너 검사하기

`docker debug` 명령을 사용해 도구가 풍부한 임시 디버그 컨테이너를 실행 중인 인스턴스에 연결합니다.

```console
$ docker debug myapp
```

여기에서 실행 중인 프로세스, 네트워크 상태, 마운트된 파일을 검사할 수 있습니다.

예를 들어 실행 중인 프로세스를 확인하려면 다음을 실행합니다.

```console
$ ps aux
```

작업이 끝나면 `exit`를 입력해 컨테이너에서 나갑니다.

### 다른 디버깅 방법

Docker Debug 외에도 다음 방법으로 DHI 컨테이너를 디버깅할 수 있습니다.

#### -dev 변형 사용하기

Docker Hardened Images는 셸과 디버깅 도구를 설치할 수 있는 패키지 관리자가 포함된 `-dev` 변형을 제공합니다. 이미지 태그를 `-dev`가 붙은 것으로 바꾸기만 하면 됩니다.

```console
$ docker run -it --rm dhi.io/python:3.13-dev sh
```

작업이 끝나면 `exit`를 입력해 컨테이너에서 나갑니다. `-dev` 변형을 사용하면 공격 표면이 늘어나므로 프로덕션 환경의 런타임으로는 권장하지 않습니다.

#### 이미지 마운트로 디버깅 도구 마운트하기

이미지 마운트 기능을 사용하면 기본 이미지를 수정하지 않고 디버깅 도구를 컨테이너에 마운트할 수 있습니다.

##### 1단계: 강화된 이미지로 컨테이너 실행하기

문제를 재현하는 DHI 기반 컨테이너로 시작합니다.

```console
$ docker run -d --name myapp dhi.io/python:3.13 python -c "import time; time.sleep(300)"
```

##### 2단계: 컨테이너에 디버깅 도구 마운트하기

도구가 풍부한 이미지(예: `busybox`)를 실행 중인 컨테이너의 네임스페이스에 마운트하는 새 컨테이너를 실행합니다.

```console
$ docker run --rm -it --pid container:myapp \
  --mount type=image,source=busybox,destination=/dbg,ro \
  dhi.io/python:3.13 /dbg/bin/sh
```

이렇게 하면 BusyBox 이미지가 `/dbg`에 마운트되어 원래 컨테이너 이미지를 변경하지 않고도 그 도구를 사용할 수 있습니다. 강화된 Python 이미지에는 표준 유틸리티가 없으므로 마운트된 도구의 전체 경로를 사용해야 합니다.

```console
$ /dbg/bin/ls /
$ /dbg/bin/ps aux
$ /dbg/bin/cat /etc/os-release
```

작업이 끝나면 `exit`를 입력해 컨테이너에서 나갑니다.

## 흔한 문제

다음은 Docker Hardened Images를 사용할 때 겪을 수 있는 구체적인 문제와 권장 해결 방법입니다.

### 권한

DHI는 보안 강화를 위해 기본적으로 루트가 아닌 사용자로 실행됩니다. 이 때문에 파일이나 디렉터리에 접근할 때 권한 문제가 생길 수 있습니다. 애플리케이션 파일과 런타임 디렉터리를 예상 UID/GID가 소유하거나 적절한 권한이 부여되어 있는지 확인하세요.

DHI가 어떤 사용자로 실행되는지 알아보려면 Docker Hub에서 해당 이미지의 저장소 페이지를 확인하세요. 자세한 내용은 [이미지 변형 세부 정보 보기](../tools/hub.md#image-variant-details-page)를 참고하세요.

### 권한이 필요한 포트

루트가 아닌 컨테이너는 기본적으로 1024 미만의 포트에 바인딩할 수 없습니다. 이는 컨테이너 런타임과 커널 양쪽에서 강제됩니다(특히 Kubernetes와 Docker Engine < 20.10).

컨테이너 안에서 애플리케이션이 권한이 필요 없는 포트(1025 이상)에서 수신 대기하도록 구성하세요. 예를 들어 `docker run -p 80:8080 my-image`는 컨테이너의 포트 8080을 호스트의 포트 80에 매핑하므로 루트 권한 없이 접근할 수 있습니다.

### 셸 없음

런타임 DHI에는 `sh`나 `bash` 같은 대화형 셸이 없습니다. 빌드나 도구가 셸이 있다고 가정한다면(예: `RUN` 명령) 앞선 빌드 스테이지에서 이미지의 `dev` 변형을 사용하고 최종 아티팩트를 런타임 이미지로 복사하세요.

DHI에 어떤 셸이 있는지, 또는 셸이 있는지 여부를 알아보려면 Docker Hub에서 해당 이미지의 저장소 페이지를 확인하세요. 자세한 내용은 [이미지 변형 세부 정보 보기](../tools/hub.md#image-variant-details-page)를 참고하세요.

또한 실행 중인 컨테이너에 셸로 접근해야 할 때는 Docker Debug를 사용하세요. 자세한 내용은 [일반 디버깅](#general-debugging)을 참고하세요.

### 엔트리포인트 차이

DHI는 Docker Official Images(DOI)나 다른 커뮤니티 이미지와 다른 엔트리포인트를 정의할 수 있습니다.

DHI의 ENTRYPOINT나 CMD를 알아보려면 Docker Hub에서 해당 이미지의 저장소 페이지를 확인하세요. 자세한 내용은 [이미지 변형 세부 정보 보기](../tools/hub.md#image-variant-details-page)를 참고하세요.

### 패키지 관리자 없음

런타임 Docker Hardened Images는 보안과 공격 표면 최소화를 위해 불필요한 요소를 제거한 이미지입니다. 따라서 `apk`나 `apt` 같은 패키지 관리자가 없습니다. 즉, 런타임 이미지에 추가 소프트웨어를 직접 설치할 수 없습니다.

빌드나 애플리케이션 설정에 패키지 설치가 필요하다면(예: 코드 컴파일, 런타임 의존성 설치, 진단 도구 추가) 빌드 스테이지에서 이미지의 `dev` 변형을 사용하세요. 그런 다음 필요한 아티팩트만 최종 런타임 이미지로 복사합니다.
