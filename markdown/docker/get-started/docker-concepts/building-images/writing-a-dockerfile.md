<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/building-images/writing-a-dockerfile.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Dockerfile 작성하기

<iframe src="https://www.youtube.com/embed/Jx8zoIhiP4c"></iframe>

## 설명

Dockerfile은 컨테이너 이미지를 만드는 데 사용하는 텍스트 기반 문서입니다. 실행할 명령, 복사할 파일, 시작 명령 등에 대한 지침을 이미지 빌더에 제공합니다.

예를 들어 다음 Dockerfile은 바로 실행할 수 있는 Python 애플리케이션을 만듭니다.

```dockerfile
FROM python:3.13
WORKDIR /usr/local/app

# Install the application dependencies
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy in the source code
COPY src ./src
EXPOSE 8080

# Setup an app user so the container doesn't run as the root user
RUN useradd app
USER app

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]
```

### 자주 쓰는 지시어

`Dockerfile`에서 가장 자주 쓰는 지시어는 다음과 같습니다.

- `FROM <image>` - 빌드가 확장할 베이스 이미지를 지정합니다.
- `WORKDIR <path>` - 파일을 복사하고 명령을 실행할 이미지 안의 경로, 즉 "작업 디렉터리"를 지정합니다.
- `COPY <host-path> <image-path>` - 빌더가 호스트에서 파일을 복사해 컨테이너 이미지에 넣게 합니다.
- `RUN <command>` - 빌더가 지정한 명령을 실행하게 합니다.
- `ENV <name> <value>` - 실행 중인 컨테이너가 사용할 환경 변수를 설정합니다.
- `EXPOSE <port-number>` - 이미지가 노출하려는 포트를 나타내는 구성을 이미지에 설정합니다.
- `USER <user-or-uid>` - 이후 모든 지시어의 기본 사용자를 설정합니다.
- `CMD ["<command>", "<arg1>"]` - 이 이미지를 사용하는 컨테이너가 실행할 기본 명령을 설정합니다.

모든 지시어를 읽거나 더 자세히 알아보려면 [Dockerfile 레퍼런스](../../../reference/dockerfile.md)를 확인하세요.

## 실습해 보기

앞의 예제에서 보았듯이 Dockerfile은 보통 다음 단계를 따릅니다.

1. 베이스 이미지를 결정합니다.
2. 애플리케이션 의존성을 설치합니다.
3. 관련 소스 코드나 바이너리를 복사합니다.
4. 최종 이미지를 구성합니다.

이 짧은 실습 가이드에서는 간단한 Node.js 애플리케이션을 빌드하는 Dockerfile을 작성합니다. JavaScript 기반 애플리케이션에 익숙하지 않아도 걱정하지 마세요. 이 가이드를 따라가는 데 꼭 필요하지는 않습니다.

### 준비하기

[이 ZIP 파일을 내려받아](https://github.com/docker/getting-started-todo-app/archive/refs/heads/build-image-from-scratch.zip) 머신의 디렉터리에 압축을 풉니다.

ZIP 파일을 내려받고 싶지 않다면 <https://github.com/docker/getting-started-todo-app> 프로젝트를 복제하고 `build-image-from-scratch` 브랜치를 체크아웃합니다.

### Dockerfile 만들기

이제 프로젝트가 있으니 `Dockerfile`을 만들 준비가 되었습니다.

1. Docker Desktop을 [내려받아 설치](https://www.docker.com/products/docker-desktop/)합니다.

2. 프로젝트를 살펴봅니다.

    `getting-started-todo-app/app/`의 내용을 살펴보세요. `Dockerfile`이 이미 있을 것입니다. 이 파일은 아무 텍스트 편집기나 코드 편집기로 열 수 있는 간단한 텍스트 파일입니다.

3. 기존 `Dockerfile`을 삭제합니다.

    이 실습에서는 처음부터 시작한다고 가정하고 새 `Dockerfile`을 만듭니다.

4. `getting-started-todo-app/app/` 폴더에 `Dockerfile`이라는 파일을 만듭니다.

    > **Dockerfile 파일 확장자**
    >
    > `Dockerfile`에는 파일 확장자가 *없다*는 점이 중요합니다. 일부 편집기는 파일에 확장자를 자동으로 추가하거나, 확장자가 없다고 불평할 수 있습니다.

5. `Dockerfile`에 다음 줄을 추가해 베이스 이미지를 정의합니다.

    ```dockerfile
    FROM node:22-alpine
    ```

6. 이제 `WORKDIR` 지시어로 작업 디렉터리를 정의합니다. 이후의 명령을 실행할 위치와 컨테이너 이미지 안에서 파일을 복사할 디렉터리를 지정합니다.

    ```dockerfile
    WORKDIR /app
    ```

7. `COPY` 지시어로 머신에 있는 프로젝트의 모든 파일을 컨테이너 이미지로 복사합니다.

    ```dockerfile
    COPY . .
    ```

8. `yarn` CLI 겸 패키지 관리자를 사용해 앱의 의존성을 설치합니다. 이를 위해 `RUN` 지시어로 명령을 실행합니다.

    ```dockerfile
    RUN yarn install --production
    ```

9. 마지막으로 `CMD` 지시어로 실행할 기본 명령을 지정합니다.

    ```dockerfile
    CMD ["node", "./src/index.js"]
    ```

    그러면 다음과 같은 Dockerfile이 완성됩니다.

    ```dockerfile
    FROM node:22-alpine
    WORKDIR /app
    COPY . .
    RUN yarn install --production
    CMD ["node", "./src/index.js"]
    ```

> **이 Dockerfile은 아직 프로덕션에 쓸 준비가 되지 않았습니다**
>
> 이 Dockerfile이 (의도적으로) 아직 모든 모범 사례를 따르지 *않는다*는 점에 유의하세요. 앱은 빌드되지만 빌드 속도나 이미지 보안이 최선은 아닙니다.
>
> 계속 읽으면서 빌드 캐시를 최대한 활용하고, 루트가 아닌 사용자로 실행하고, 다단계 빌드를 사용하는 방법을 배우세요.

## 추가 자료

Dockerfile 작성 방법을 더 알아보려면 다음 자료를 참고하세요.

* [Dockerfile 레퍼런스](../../../reference/dockerfile.md)
* [Dockerfile 모범 사례](../../../build/building/best-practices.md)
* [베이스 이미지](../../../build/building/base-images.md)
* [Gordon](https://docs.docker.com/ai/gordon/). Docker의 AI 어시스턴트가 프로젝트에 맞는 Dockerfile을 생성할 수 있습니다. Gordon에게 코드를 분석하고 사용하는 언어와 프레임워크에 최적화된 Dockerfile을 제안하도록 요청하세요.

## 다음 단계

Dockerfile을 만들고 기초를 배웠으니 이제 이미지를 빌드하고, 태그를 붙이고, 푸시하는 방법을 배울 차례입니다.

[이미지 빌드, 태그 지정, 게시하기](build-tag-and-publish-an-image.md)
