<!-- 원문: https://github.com/docker/docs/blob/445b3c4fbb0c103749f699fa2e1a3eda2da7e1c6/content/get-started/workshop/09_image_best.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 빌드 모범 사례

## 이미지 레이어 구성

`docker image history` 명령을 사용하면 이미지 안의 각 레이어를 만드는 데 사용된 명령을 볼 수 있습니다.

1. `docker image history` 명령으로 앞에서 만든 `getting-started` 이미지의 레이어를 확인합니다.

    ```console
    $ docker image history getting-started
    ```

    다음과 비슷한 출력이 표시됩니다.

    ```plaintext
    IMAGE               CREATED             CREATED BY                                      SIZE                COMMENT
    a78a40cbf866        18 seconds ago      /bin/sh -c #(nop)  CMD ["node" "src/index.j…    0B                  
    f1d1808565d6        19 seconds ago      /bin/sh -c npm install --omit=dev               85.4MB              
    a2c054d14948        36 seconds ago      /bin/sh -c #(nop) COPY dir:5dc710ad87c789593…   198kB               
    9577ae713121        37 seconds ago      /bin/sh -c #(nop) WORKDIR /app                  0B                  
    b95baba1cfdb        13 days ago         /bin/sh -c #(nop)  CMD ["node"]                 0B                  
    <missing>           13 days ago         /bin/sh -c #(nop)  ENTRYPOINT ["docker-entry…   0B                  
    <missing>           13 days ago         /bin/sh -c #(nop) COPY file:238737301d473041…   116B                
    <missing>           13 days ago         /bin/sh -c apk add --no-cache --virtual .bui…   5.35MB              
    <missing>           13 days ago         /bin/sh -c addgroup -g 1000 node     && addu…   74.3MB              
    <missing>           13 days ago         /bin/sh -c #(nop)  ENV NODE_VERSION=12.14.1     0B                  
    <missing>           13 days ago         /bin/sh -c #(nop)  CMD ["/bin/sh"]              0B                  
    <missing>           13 days ago         /bin/sh -c #(nop) ADD file:e69d441d729412d24…   5.59MB   
    ```

    각 줄은 이미지의 레이어를 나타냅니다. 맨 아래에 베이스가, 맨 위에 최신 레이어가 표시됩니다. 이를 통해 각 레이어의 크기도 빠르게 확인할 수 있어 큰 이미지를 진단하는 데 도움이 됩니다.

2. 여러 줄이 잘려 있는 것을 볼 수 있습니다. `--no-trunc` 플래그를 추가하면 전체 출력을 볼 수 있습니다.

    ```console
    $ docker image history --no-trunc getting-started
    ```

## 레이어 캐싱

레이어 구성을 실제로 살펴보았으니, 컨테이너 이미지의 빌드 시간을 줄이는 데 도움이 되는 중요한 교훈이 있습니다. 레이어가 변경되면 그 아래로 이어지는 모든 레이어도 다시 만들어야 합니다.

시작하기 앱을 위해 만든 다음 Dockerfile을 살펴보세요.

```dockerfile
# syntax=docker/dockerfile:1
FROM node:24-alpine
WORKDIR /app
COPY . .
RUN npm install --omit=dev
CMD ["node", "src/index.js"]
EXPOSE 3000
```

이미지 이력 출력으로 돌아가 보면 Dockerfile의 각 명령이 이미지의 새 레이어가 되는 것을 볼 수 있습니다. 이미지를 변경했을 때 의존성을 다시 설치해야 했던 것을 기억할 것입니다. 빌드할 때마다 같은 의존성을 다시 옮기는 것은 그다지 합리적이지 않습니다.

이를 해결하려면 의존성 캐싱을 지원하도록 Dockerfile을 재구성해야 합니다. Node 기반 애플리케이션의 의존성은 `package.json` 파일에 정의됩니다. 그 파일만 먼저 복사하고, 의존성을 설치한 다음, 나머지를 모두 복사할 수 있습니다. 그러면 `package.json`이 변경된 경우에만 의존성을 다시 만듭니다.

1. `package.json`을 먼저 복사하고, 의존성을 설치한 다음, 나머지를 모두 복사하도록 Dockerfile을 업데이트합니다.

    ```dockerfile
    # syntax=docker/dockerfile:1
    FROM node:24-alpine
    WORKDIR /app
    COPY package.json package-lock.json ./
    RUN npm install --omit=dev
    COPY . .
    CMD ["node", "src/index.js"]
    ```

2. `docker build`로 새 이미지를 빌드합니다.

    ```console
    $ docker build -t getting-started .
    ```

    다음과 같은 출력이 표시됩니다.

    ```plaintext
    [+] Building 16.1s (10/10) FINISHED
    => [internal] load build definition from Dockerfile
    => => transferring dockerfile: 175B
    => [internal] load .dockerignore
    => => transferring context: 2B
    => [internal] load metadata for docker.io/library/node:24-alpine
    => [internal] load build context
    => => transferring context: 53.37MB
    => [1/5] FROM docker.io/library/node:24-alpine
    => CACHED [2/5] WORKDIR /app
    => [3/5] COPY package.json package-lock.json ./
    => [4/5] RUN npm install --omit=dev
    => [5/5] COPY . .
    => exporting to image
    => => exporting layers
    => => writing image     sha256:d6f819013566c54c50124ed94d5e66c452325327217f4f04399b45f94e37d25
    => => naming to docker.io/library/getting-started
    ```

3. 이제 `src/static/index.html` 파일을 변경합니다. 예를 들어 `<title>`을 "The Awesome Todo App"으로 바꿉니다.

4. `docker build -t getting-started .`로 Docker 이미지를 다시 빌드합니다. 이번에는 출력이 조금 다르게 보입니다.

    ```plaintext
    [+] Building 1.2s (10/10) FINISHED
    => [internal] load build definition from Dockerfile
    => => transferring dockerfile: 37B
    => [internal] load .dockerignore
    => => transferring context: 2B
    => [internal] load metadata for docker.io/library/node:24-alpine
    => [internal] load build context
    => => transferring context: 450.43kB
    => [1/5] FROM docker.io/library/node:24-alpine
    => CACHED [2/5] WORKDIR /app
    => CACHED [3/5] COPY package.json package-lock.json ./
    => CACHED [4/5] RUN npm install
    => [5/5] COPY . .
    => exporting to image
    => => exporting layers
    => => writing image     sha256:91790c87bcb096a83c2bd4eb512bc8b134c757cda0bdee4038187f98148e2eda
    => => naming to docker.io/library/getting-started
    ```

    먼저 빌드가 훨씬 빨라진 것을 알 수 있습니다. 그리고 여러 단계가 이전에 캐시된 레이어를 사용하는 것을 볼 수 있습니다. 이 이미지와 업데이트를 푸시하고 가져오는 것도 훨씬 빨라집니다.

## 다단계 빌드

다단계 빌드는 여러 단계를 사용해 이미지를 만들 수 있게 해 주는 매우 강력한 도구입니다. 여러 가지 장점이 있습니다.

- 빌드 시점 의존성을 런타임 의존성에서 분리합니다.
- 앱을 실행하는 데 필요한 것만 담아 전체 이미지 크기를 줄입니다.

### Maven/Tomcat 예제

Java 기반 애플리케이션을 빌드하려면 소스 코드를 Java 바이트코드로 컴파일할 JDK가 필요합니다. 하지만 그 JDK는 프로덕션에서는 필요하지 않습니다. 또한 앱 빌드에 Maven이나 Gradle 같은 도구를 사용할 수도 있는데, 이 역시 최종 이미지에는 필요하지 않습니다. 이때 다단계 빌드가 도움이 됩니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM maven AS build
WORKDIR /app
COPY . .
RUN mvn package

FROM tomcat
COPY --from=build /app/target/file.war /usr/local/tomcat/webapps 
```

이 예제에서는 한 단계(`build`라고 부릅니다)를 사용해 Maven으로 실제 Java 빌드를 수행합니다. (`FROM tomcat`에서 시작하는) 두 번째 단계에서는 `build` 단계의 파일을 복사합니다. 최종 이미지는 마지막으로 만들어지는 단계뿐이며, `--target` 플래그로 재정의할 수 있습니다.

### React 예제

React 애플리케이션을 빌드할 때는 JS 코드(보통 JSX), SASS 스타일시트 등을 정적 HTML, JS, CSS로 컴파일하기 위해 Node 환경이 필요합니다. 서버 측 렌더링을 하지 않는다면 프로덕션 빌드에는 Node 환경조차 필요하지 않습니다. 정적 리소스를 정적 nginx 컨테이너에 담아 제공할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM node:24-alpine AS build
WORKDIR /app
COPY package* ./
RUN npm install
COPY public ./public
COPY src ./src
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
```

앞의 Dockerfile 예제에서는 `node:24-alpine` 이미지로 빌드를 수행한(레이어 캐싱을 최대화) 다음 출력을 nginx 컨테이너로 복사합니다.

!!! tip "팁"

    이 React 예제는 설명을 위한 것입니다. 시작하기 할 일 앱은 React 프런트엔드가 아니라 `Node.js` 백엔드 애플리케이션입니다.

## 요약

이 절에서는 레이어 캐싱과 다단계 빌드를 비롯한 몇 가지 이미지 빌드 모범 사례를 배웠습니다.

관련 정보:

- [Dockerfile 레퍼런스](../../reference/dockerfile.md)
- [Dockerfile 모범 사례](../../build/building/best-practices.md)

## 다음 단계

다음 절에서는 컨테이너를 계속 학습하는 데 사용할 수 있는 추가 자료를 알아봅니다.

[다음 단계](10_what_next.md)
