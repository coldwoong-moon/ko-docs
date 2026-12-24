<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/building-images/using-the-build-cache.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 캐시 사용하기

<iframe src="https://www.youtube.com/embed/Ri6jMknjprY"></iframe>

## 설명

[시작하기](writing-a-dockerfile.md) 앱을 위해 만든 다음 Dockerfile을 살펴보세요.

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY . .
RUN yarn install --production
CMD ["node", "./src/index.js"]
```

`docker build` 명령을 실행해 새 이미지를 만들면 Docker는 Dockerfile의 각 지시어를 지정된 순서대로 실행하고 명령마다 레이어를 만듭니다. Docker는 지시어마다 이전 빌드의 지시어를 재사용할 수 있는지 확인합니다. 비슷한 지시어를 이미 실행한 적이 있으면 다시 할 필요 없이 캐시된 결과를 사용합니다. 그래서 빌드 과정이 더 빠르고 효율적으로 되어 소중한 시간과 자원을 아낄 수 있습니다.

빌드 캐시를 효과적으로 사용하면 이전 빌드의 결과를 재사용하고 불필요한 작업을 건너뛰어 빌드를 더 빠르게 할 수 있습니다. 캐시를 최대한 활용하고 자원과 시간이 많이 드는 재빌드를 피하려면 캐시 무효화가 어떻게 동작하는지 이해하는 것이 중요합니다. 캐시가 무효화되는 상황의 몇 가지 예는 다음과 같습니다.

- `RUN` 지시어의 명령을 변경하면 그 레이어가 무효화됩니다. Dockerfile의 `RUN` 명령이 수정되면 Docker가 변경을 감지하고 빌드 캐시를 무효화합니다.

- `COPY`나 `ADD` 지시어로 이미지에 복사한 파일이 변경되는 경우. Docker는 프로젝트 디렉터리 안의 파일 변경을 주시합니다. 내용의 변경이든 권한 같은 속성의 변경이든, Docker는 이러한 수정을 캐시를 무효화할 계기로 봅니다.

- 레이어 하나가 무효화되면 뒤따르는 모든 레이어도 무효화됩니다. 베이스 이미지나 중간 레이어를 포함한 이전 레이어가 변경으로 무효화되면 Docker는 그 레이어에 의존하는 이후 레이어도 무효화합니다. 그래서 빌드 과정이 동기화된 상태로 유지되고 불일치가 방지됩니다.

Dockerfile을 작성하거나 편집할 때는 빌드가 최대한 빠르고 효율적으로 실행되도록 불필요한 캐시 미스가 없는지 살펴보세요.

## 실습해 보기

이 실습 가이드에서는 Node.js 애플리케이션에서 Docker 빌드 캐시를 효과적으로 사용하는 방법을 배웁니다.

### 애플리케이션 빌드하기

1. Docker Desktop을 [내려받아 설치](https://www.docker.com/products/docker-desktop/)합니다.

2. 터미널을 열고 [이 샘플 애플리케이션을 복제](https://github.com/dockersamples/todo-list-app)합니다.

    ```console
    $ git clone https://github.com/dockersamples/todo-list-app
    ```

3. `todo-list-app` 디렉터리로 이동합니다.

    ```console
    $ cd todo-list-app
    ```

    이 디렉터리 안에는 다음 내용의 `Dockerfile` 파일이 있습니다.

    ```dockerfile
    FROM node:22-alpine
    WORKDIR /app
    COPY . .
    RUN yarn install --production
    EXPOSE 3000
    CMD ["node", "./src/index.js"]
    ```

4. 다음 명령을 실행해 Docker 이미지를 빌드합니다.

    ```console
    $ docker build .
    ```

    빌드 과정의 결과는 다음과 같습니다.

    ```console
    [+] Building 20.0s (10/10) FINISHED
    ```

    첫 번째 줄은 전체 빌드 과정에 *20.0초*가 걸렸음을 나타냅니다. 첫 번째 빌드는 의존성을 설치하므로 시간이 걸릴 수 있습니다.

5. 변경 없이 다시 빌드합니다.

    이제 소스 코드나 Dockerfile을 변경하지 않고 다음과 같이 `docker build` 명령을 다시 실행합니다.

    ```console
    $ docker build .
    ```

    명령과 컨텍스트가 바뀌지 않는 한 첫 번째 이후의 빌드는 캐시 메커니즘 덕분에 더 빠릅니다. Docker는 빌드 과정에서 생성된 중간 레이어를 캐시합니다. Dockerfile이나 소스 코드를 변경하지 않고 이미지를 다시 빌드하면 Docker가 캐시된 레이어를 재사용해 빌드 과정을 크게 앞당깁니다.

    ```console
    [+] Building 1.0s (9/9) FINISHED                                                                            docker:desktop-linux
     => [internal] load build definition from Dockerfile                                                                        0.0s
     => => transferring dockerfile: 187B                                                                                        0.0s
     ...
     => [internal] load build context                                                                                           0.0s
     => => transferring context: 8.16kB                                                                                         0.0s
     => CACHED [2/4] WORKDIR /app                                                                                               0.0s
     => CACHED [3/4] COPY . .                                                                                                   0.0s
     => CACHED [4/4] RUN yarn install --production                                                                              0.0s
     => exporting to image                                                                                                      0.0s
     => => exporting layers                                                                                                     0.0s
     => => exporting manifest
    ```

    두 번째 빌드는 캐시된 레이어를 활용해 단 1.0초 만에 끝났습니다. 의존성 설치처럼 시간이 많이 걸리는 단계를 반복할 필요가 없습니다.

    <table>
    <thead>
    <tr>
    <th>단계
    </th>
    <th>설명
    </th>
    <th>소요 시간(첫 번째 실행)
    </th>
    <th>소요 시간(두 번째 실행)
    </th>
    </tr>
    </thead>
    <tbody>
    <tr>
    <td>1
    </td>
    <td><code>Dockerfile에서 빌드 정의 불러오기</code>
    </td>
    <td>0.0 초
    </td>
    <td>0.0 초
    </td>
    </tr>
    <tr>
    <td>2
    </td>
    <td><code>docker.io/library/node:22-alpine의 메타데이터 불러오기</code>
    </td>
    <td>2.7 초
    </td>
    <td>0.9 초
    </td>
    </tr>
    <tr>
    <td>3
    </td>
    <td><code>.dockerignore 불러오기</code>
    </td>
    <td>0.0 초
    </td>
    <td>0.0 초
    </td>
    </tr>
    <tr>
    <td>4
    </td>
    <td><code>빌드 컨텍스트 불러오기</code>
    <p>
    (Context size: 4.60MB)
    </td>
    <td>0.1 초
    </td>
    <td>0.0 초
    </td>
    </tr>
    <tr>
    <td>5
    </td>
    <td><code>작업 디렉터리 설정(WORKDIR)</code>
    </td>
    <td>0.1 초
    </td>
    <td>0.0 초
    </td>
    </tr>
    <tr>
    <td>6
    </td>
    <td><code>로컬 코드를 컨테이너로 복사</code>
    </td>
    <td>0.0 초
    </td>
    <td>0.0 초
    </td>
    </tr>
    <tr>
    <td>7
    </td>
    <td><code>yarn install --production 실행</code>
    </td>
    <td>10.0 초
    </td>
    <td>0.0 초
    </td>
    </tr>
    <tr>
    <td>8
    </td>
    <td><code>레이어 내보내기</code>
    </td>
    <td>2.2 초
    </td>
    <td>0.0 초
    </td>
    </tr>
    <tr>
    <td>9
    </td>
    <td><code>최종 이미지 내보내기</code>
    </td>
    <td>3.0 초
    </td>
    <td>0.0 초
    </td>
    </tr>
    </tbody>
    </table>

    `docker image history` 출력으로 돌아가 보면 Dockerfile의 각 명령이 이미지의 새 레이어가 되는 것을 볼 수 있습니다. 이미지를 변경했을 때 `yarn` 의존성을 다시 설치해야 했던 것을 기억할 것입니다. 이 문제를 해결할 방법이 있을까요? 빌드할 때마다 같은 의존성을 다시 설치하는 것은 그다지 합리적이지 않습니다.

    이를 해결하려면 정말 무효화해야 할 때가 아니면 의존성 캐시가 유효하게 유지되도록 Dockerfile을 재구성합니다. Node 기반 애플리케이션의 의존성은 `package.json` 파일에 정의됩니다. 이 파일이 변경되면 의존성을 다시 설치하고, 변경되지 않으면 캐시된 의존성을 사용하는 것이 좋습니다. 그러므로 그 파일만 먼저 복사하고, 의존성을 설치한 다음, 마지막으로 나머지를 모두 복사합니다. 그러면 `package.json` 파일이 변경된 경우에만 yarn 의존성을 다시 만들면 됩니다.

6. `package.json` 파일을 먼저 복사하고, 의존성을 설치한 다음, 나머지를 모두 복사하도록 Dockerfile을 업데이트합니다.

    ```dockerfile
    FROM node:22-alpine
    WORKDIR /app
    COPY package.json yarn.lock ./
    RUN yarn install --production 
    COPY . . 
    EXPOSE 3000
    CMD ["node", "src/index.js"]
    ```

7. Dockerfile과 같은 폴더에 다음 내용으로 `.dockerignore` 파일을 만듭니다.

    ```plaintext
    node_modules
    ```

8. 새 이미지를 빌드합니다.

    ```console
    $ docker build .
    ```

    그러면 다음과 비슷한 출력이 표시됩니다.

    ```console
    [+] Building 16.1s (10/10) FINISHED
    => [internal] load build definition from Dockerfile                                               0.0s
    => => transferring dockerfile: 175B                                                               0.0s
    => [internal] load .dockerignore                                                                  0.0s
    => => transferring context: 2B                                                                    0.0s
    => [internal] load metadata for docker.io/library/node:22-alpine                                  0.0s
    => [internal] load build context                                                                  0.8s
    => => transferring context: 53.37MB                                                               0.8s
    => [1/5] FROM docker.io/library/node:22-alpine                                                    0.0s
    => CACHED [2/5] WORKDIR /app                                                                      0.0s
    => [3/5] COPY package.json yarn.lock ./                                                           0.2s
    => [4/5] RUN yarn install --production                                                           14.0s
    => [5/5] COPY . .                                                                                 0.5s
    => exporting to image                                                                             0.6s
    => => exporting layers                                                                            0.6s
    => => writing image     
    sha256:d6f819013566c54c50124ed94d5e66c452325327217f4f04399b45f94e37d25        0.0s
    => => naming to docker.io/library/node-app:2.0                                                 0.0s
    ```

    모든 레이어가 다시 빌드된 것을 볼 수 있습니다. Dockerfile을 꽤 많이 바꾸었으므로 전혀 문제가 없습니다.

9. 이제 `src/static/index.html` 파일을 변경합니다(예를 들어 제목을 "The Awesome Todo App"으로 바꿉니다).

10. Docker 이미지를 빌드합니다. 이번에는 출력이 조금 다르게 보입니다.

    ```console
    $ docker build -t node-app:3.0 .
    ```

    그러면 다음과 비슷한 출력이 표시됩니다.

    ```console
    [+] Building 1.2s (10/10) FINISHED 
    => [internal] load build definition from Dockerfile                                               0.0s
    => => transferring dockerfile: 37B                                                                0.0s
    => [internal] load .dockerignore                                                                  0.0s
    => => transferring context: 2B                                                                    0.0s
    => [internal] load metadata for docker.io/library/node:22-alpine                                  0.0s 
    => [internal] load build context                                                                  0.2s
    => => transferring context: 450.43kB                                                              0.2s
    => [1/5] FROM docker.io/library/node:22-alpine                                                    0.0s
    => CACHED [2/5] WORKDIR /app                                                                      0.0s
    => CACHED [3/5] COPY package.json yarn.lock ./                                                    0.0s
    => CACHED [4/5] RUN yarn install --production                                                     0.0s
    => [5/5] COPY . .                                                                                 0.5s 
    => exporting to image                                                                             0.3s
    => => exporting layers                                                                            0.3s
    => => writing image     
    sha256:91790c87bcb096a83c2bd4eb512bc8b134c757cda0bdee4038187f98148e2eda       0.0s
    => => naming to docker.io/library/node-app:3.0                                                 0.0s
    ```

    먼저 빌드가 훨씬 빨라진 것을 알 수 있습니다. 여러 단계가 이전에 캐시된 레이어를 사용하는 것을 볼 수 있습니다. 빌드 캐시를 사용하고 있다는 좋은 소식입니다. 이 이미지와 업데이트를 푸시하고 가져오는 것도 훨씬 빨라집니다.

이러한 최적화 기법을 따르면 Docker 빌드를 더 빠르고 효율적으로 만들어 반복 주기를 줄이고 개발 생산성을 높일 수 있습니다.

## 추가 자료

* [캐시 관리로 빌드 최적화하기](../../../build/cache/index.md)
* [캐시 스토리지 백엔드](../../../build/cache/backends/index.md)
* [빌드 캐시 무효화](../../../build/cache/invalidation.md)

## 다음 단계

Docker 빌드 캐시를 효과적으로 사용하는 방법을 이해했으니 다단계 빌드를 배울 준비가 되었습니다.

[다단계 빌드](multi-stage-builds.md)
