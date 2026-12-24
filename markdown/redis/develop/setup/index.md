<!-- 원문: https://redis.io/docs/latest/develop/setup/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 시작하기

어떤 방식으로 배포하든 Redis를 실행하고 첫 애플리케이션을 연결합니다.

Redis는 데이터베이스, 캐시, 스트리밍 엔진, 메시지 브로커, 컨텍스트 엔진, 피처 플랫폼 등으로 사용할 수 있습니다. 이 안내서에서는 Redis Open Source, Redis Cloud, Redis Software에서 Redis 배포를 만드는 방법을 배웁니다. 그런 다음 배포에 연결하는 애플리케이션을 만드는 방법을 배웁니다.

## Redis 배포 만들기

이 절에서는 Redis 배포를 설정하고 `redis-cli`로 연결하는 방법을 보여 줍니다.

1. 의존성 설치하기

    === "Redis Open Source"

        - 2단계의 Docker 빠른 시작을 실행하기 위해 설치된 [Docker](https://docs.docker.com/get-docker/). Docker 없이 설치하려면 [Linux, macOS 또는 소스에서 Redis 설치하기](../../operate/oss_and_stack/install/install-stack/index.md)에서 해당 시스템 요구 사항을 참고하세요.

    === "Redis Cloud"

        - [Redis Cloud 콘솔](https://cloud.redis.io)에서 가입하고 데이터베이스를 관리하기 위한 웹 브라우저.
        - 3단계에서 데이터베이스에 연결하기 위해 로컬에 설치된 `redis-cli`.

            ```sh
            curl -fsSL https://packages.redis.io/redis-cli/install.sh | sh
            ```

            자세한 내용은 [redis-cli 설치하기](../../operate/oss_and_stack/install/install-stack/install-redis-cli.md)를 참고하세요.

    === "Redis Software"

        - 2단계의 Docker 빠른 시작을 실행하기 위해 설치된 [Docker](https://docs.docker.com/get-docker/). Docker 없이 설치하려면 [Linux에서 Redis Software 빠른 시작](https://redis.io/docs/latest/operate/rs/installing-upgrading/quickstarts/redis-enterprise-software-quickstart/)에서 해당 시스템 요구 사항을 참고하세요.
        - 2단계에서 REST API로 데이터베이스를 만들려는 경우 `curl`과 같은 명령줄 HTTP 클라이언트.

2. 모든 기능을 갖춘 배포 설정하기

    === "Redis Open Source"

        [Redis Open Source](../../operate/oss_and_stack/index.md)는 무료로 사용할 수 있는 자체 관리형 핵심 Redis 서버입니다. 가장 빠르게 실행하는 방법은 Docker를 사용하는 것입니다.

        ```sh
        docker run -d --name redis -p 6379:6379 redis:latest
        ```

        서버를 시작하면 데이터베이스가 만들어지며, 별도의 생성 단계는 없습니다. 전체 절차는 [Docker에서 Redis 실행하기](../../operate/oss_and_stack/install/install-stack/docker.md)를 참고하고, Docker 없이 설치하려면 [Linux, macOS 또는 소스에서 Redis 설치하기](../../operate/oss_and_stack/install/install-stack/index.md)를 참고하세요.

    === "Redis Cloud"

        [가입하고 데이터베이스를 만드세요](https://redis.io/try-free/). 가입하면 무료 30MB 데이터베이스가 만들어집니다.

        콘솔에서 추가 데이터베이스나 다른 유형의 데이터베이스를 만들려면 다음을 참고하세요.

        - [Essentials 데이터베이스 만들기](https://redis.io/docs/latest/operate/rc/databases/create-database/create-essentials-database/): 처리량이 낮은 워크로드, 교육, 프로토타입 제작을 위한 비용 효율적인 완전 관리형 데이터베이스입니다.
        - [Pro 데이터베이스 만들기](https://redis.io/docs/latest/operate/rc/databases/create-database/create-pro-database-new/): 더 높은 처리량, 더 큰 데이터셋, Active-Active와 클러스터링 같은 고급 기능이 필요한 프로덕션 워크로드를 위한 전용 "종량제" 데이터베이스입니다.

    === "Redis Software"

        [Redis Software](https://redis.io/docs/latest/operate/rs/)는 자체 인프라에 설치하고 실행하는 자체 관리형 Redis 클러스터입니다. 가장 빠르게 사용해 보는 방법은 Docker를 사용하는 것입니다.

        ```sh
        docker run -d --cap-add sys_resource --name RE -p 8443:8443 -p 9443:9443 -p 12000:12000 redislabs/redis
        ```

        전체 절차는 [Docker에서 Redis Software 빠른 시작](https://redis.io/docs/latest/operate/rs/installing-upgrading/quickstarts/docker-quickstart/)을 참고하고, Docker 없이 설치하려면 [Linux에서 Redis Software 빠른 시작](https://redis.io/docs/latest/operate/rs/installing-upgrading/quickstarts/redis-enterprise-software-quickstart/)을 참고하세요.

        Redis Software에서는 콘솔이나 REST API를 사용하여 데이터베이스를 만들 수 있습니다. REST API로 데이터베이스를 만들려면 다음과 같이 합니다.

        ```sh
        POST https://<host>:<port>/v1/bdbs
        {
            "name": "test-database",
            "type": "redis",
            "memory_size": 1073741824,
            // Additional fields
        }
        ```

        콘솔 방법과 추가 구성 필드를 포함한 전체 절차는 [데이터베이스 만들기](https://redis.io/docs/latest/operate/rs/databases/create/)를 참고하세요.

3. 배포에 연결하기

    === "Redis Open Source"

        2단계의 `docker run` 명령으로 Redis를 시작했다면 다음 명령으로 데이터베이스에 연결할 수 있습니다.

        ```sh
        docker exec -it redis redis-cli
        ```

        Docker를 사용하지 않는 설치와 CLI 대신 사용할 수 있는 GUI인 [Redis Insight](https://redis.io/docs/latest/develop/tools/insight/)를 포함한 전체 절차는 [Redis CLI](../tools/cli.md)를 참고하세요.

    === "Redis Cloud"

        [Redis Cloud 콘솔](https://cloud.redis.io)의 연결 마법사에서 데이터베이스의 호스트, 포트, 비밀번호를 가져온 다음 `redis-cli`로 연결합니다.

        ```sh
        redis-cli -h <hostname> -p <portnumber> -a <password>
        ```

        Redis Insight와 클라이언트 라이브러리 옵션을 포함한 전체 절차는 [Redis Cloud 데이터베이스에 연결하기](https://redis.io/docs/latest/operate/rc/databases/connect/)를 참고하세요.

    === "Redis Software"

        다음 명령을 사용하여 Redis Software 데이터베이스에 연결합니다.

        ```sh
        docker exec -it <container_name_or_ID> redis-cli -h <host_or_IP> -p <port>
        ```

        전체 절차와 Redis Insight 및 클라이언트 라이브러리 연결을 포함한 추가 옵션은 [Redis Software 데이터베이스에 연결하기](https://redis.io/docs/latest/operate/rs/databases/connect/)를 참고하세요.

축하합니다! Redis 배포를 성공적으로 설정하고 연결했습니다.

다음 절에서는 배포에 연결하여 데이터와 상호 작용하는 애플리케이션을 만드는 방법을 배웁니다.

## 첫 Redis 애플리케이션 만들기

애플리케이션에서 Redis 배포에 연결하려면 공식 [Redis 클라이언트 라이브러리](../clients/index.md) 중 하나를 사용할 수 있습니다.

1. 애플리케이션 초기화하기

    === "Python"

        프로젝트 디렉터리를 만들고 [redis-py를 설치](../clients/redis-py/index.md#install)합니다.

        ```sh
        mkdir python-quickstart
        cd python-quickstart
        pip install redis
        ```

    === "Node.js"

        프로젝트 디렉터리를 만들고 [node-redis를 설치](https://redis.io/docs/latest/develop/clients/nodejs/#install)합니다.

        ```sh
        mkdir node-quickstart
        cd node-quickstart
        npm init -y
        npm install redis
        ```

    === "Java"

        Maven 프로젝트의 `pom.xml`에 [Jedis](https://redis.io/docs/latest/develop/clients/jedis/)를 의존성으로 추가합니다.

        ```xml
        <dependency>
            <groupId>redis.clients</groupId>
            <artifactId>jedis</artifactId>
            <version>7.2.0</version>
        </dependency>
        ```

    === "Go"

        프로젝트 디렉터리를 만들고 [go-redis를 설치](https://redis.io/docs/latest/develop/clients/go/)합니다.

        ```sh
        mkdir go-quickstart
        cd go-quickstart
        go mod init go-quickstart
        go get github.com/redis/go-redis/v9
        ```

    === "C#"

        프로젝트 디렉터리를 만들고 [StackExchange.Redis를 설치](https://redis.io/docs/latest/develop/clients/dotnet/)합니다.

        ```sh
        mkdir csharp-quickstart
        cd csharp-quickstart
        dotnet new console
        dotnet add package StackExchange.Redis
        ```

    === "Ruby"

        프로젝트 디렉터리를 만들고 [redis-rb를 설치](https://redis.io/docs/latest/develop/clients/ruby/#install)합니다.

        ```sh
        mkdir ruby-quickstart
        cd ruby-quickstart
        gem install redis
        ```

    === "C"

        소스에서 [hiredis를 빌드하고 설치](https://redis.io/docs/latest/develop/clients/hiredis/#build-and-install)합니다.

        ```sh
        git clone https://github.com/redis/hiredis.git
        cd hiredis
        make
        sudo make install
        ```

    === "Rust"

        프로젝트 디렉터리를 만들고 `Cargo.toml`에 [`redis` 크레이트를 의존성으로 추가](https://redis.io/docs/latest/develop/clients/rust/#install)합니다.

        ```toml
        [dependencies]
        redis = "1.0.4"
        ```

    === "PHP"

        [Composer](https://redis.io/docs/latest/develop/clients/php/#install)를 사용하여 Predis를 설치합니다.

        ```sh
        composer require predis/predis
        ```

    === "RedisVL"

        프로젝트 디렉터리를 만들고 [RedisVL을 설치](../ai/redisvl/install.md)합니다.

        ```sh
        mkdir redisvl-quickstart
        cd redisvl-quickstart
        pip install redisvl
        ```

2. 애플리케이션 만들기

    === "Python"

        다음 코드를 `app.py`에 복사합니다. 이 코드는 데이터베이스에 연결하여 값을 설정하고 가져옵니다.

        ```python
        import redis

        r = redis.Redis(host='localhost', port=6379, decode_responses=True)

        r.set('bike:1', 'Process 134')
        print(r.get('bike:1'))
        ```

    === "Node.js"

        다음 코드를 `index.js`에 복사합니다. 이 코드는 데이터베이스에 연결하여 값을 설정하고 가져옵니다.

        ```js
        import { createClient } from 'redis';

        const client = createClient();
        client.on('error', err => console.log('Redis Client Error', err));
        await client.connect();

        await client.set('bike:1', 'Process 134');
        const value = await client.get('bike:1');
        console.log(value);
        ```

    === "Java"

        다음 코드를 `Main.java`에 복사합니다. 이 코드는 데이터베이스에 연결하여 값을 설정하고 가져옵니다.

        ```java
        package org.example;
        import redis.clients.jedis.RedisClient;

        public class Main {
            public static void main(String[] args) {
                RedisClient jedis = RedisClient.create("redis://localhost:6379");

                String res1 = jedis.set("bike:1", "Process 134");
                System.out.println(res1);

                String res2 = jedis.get("bike:1");
                System.out.println(res2);

                jedis.close();
            }
        }
        ```

    === "Go"

        다음 코드를 `main.go`에 복사합니다. 이 코드는 데이터베이스에 연결하여 값을 설정하고 가져옵니다.

        ```go
        package main

        import (
            "context"
            "fmt"
            "github.com/redis/go-redis/v9"
        )

        func main() {
            ctx := context.Background()
            client := redis.NewClient(&redis.Options{
                Addr: "localhost:6379",
            })

            if err := client.Set(ctx, "bike:1", "Process 134", 0).Err(); err != nil {
                panic(err)
            }

            val, err := client.Get(ctx, "bike:1").Result()
            if err != nil {
                panic(err)
            }
            fmt.Println(val)
        }
        ```

    === "C#"

        다음 코드를 `Program.cs`에 복사합니다. 이 코드는 데이터베이스에 연결하여 값을 설정하고 가져옵니다.

        ```csharp
        using StackExchange.Redis;

        ConnectionMultiplexer redis = ConnectionMultiplexer.Connect("localhost:6379");
        IDatabase db = redis.GetDatabase();

        db.StringSet("bike:1", "Process 134");
        Console.WriteLine(db.StringGet("bike:1"));
        ```

    === "Ruby"

        다음 코드를 `app.rb`에 복사합니다. 이 코드는 데이터베이스에 연결하여 값을 설정하고 가져옵니다.

        ```ruby
        require 'redis'

        r = Redis.new

        r.set('bike:1', 'Process 134')
        puts r.get('bike:1')
        ```

    === "C"

        다음 코드를 `main.c`에 복사합니다. 이 코드는 데이터베이스에 연결하여 값을 설정하고 가져옵니다.

        ```c
        #include <stdio.h>
        #include <stdlib.h>
        #include <hiredis/hiredis.h>

        int main() {
            redisContext *c = redisConnect("127.0.0.1", 6379);
            if (c == NULL || c->err) {
                printf("Connection error\n");
                exit(1);
            }

            redisReply *reply = redisCommand(c, "SET bike:1 %s", "Process 134");
            printf("%s\n", reply->str);
            freeReplyObject(reply);

            reply = redisCommand(c, "GET bike:1");
            printf("%s\n", reply->str);
            freeReplyObject(reply);

            redisFree(c);
            return 0;
        }
        ```

    === "Rust"

        다음 코드를 `src/main.rs`에 복사합니다. 이 코드는 데이터베이스에 연결하여 값을 설정하고 가져옵니다.

        ```rust
        use redis::Commands;

        fn main() -> redis::RedisResult<()> {
            let client = redis::Client::open("redis://127.0.0.1:6379")?;
            let mut con = client.get_connection()?;

            con.set("bike:1", "Process 134")?;
            let value: String = con.get("bike:1")?;
            println!("{value}");

            Ok(())
        }
        ```

    === "PHP"

        다음 코드를 `app.php`에 복사합니다. 이 코드는 데이터베이스에 연결하여 값을 설정하고 가져옵니다.

        ```php
        <?php
        require 'vendor/autoload.php';

        use Predis\Client;

        $client = new Client([
            'scheme' => 'tcp',
            'host'   => '127.0.0.1',
            'port'   => 6379,
        ]);

        $client->set('bike:1', 'Process 134');
        echo $client->get('bike:1') . PHP_EOL;
        ```

    === "RedisVL"

        RedisVL은 범용 키-값 클라이언트가 아니라 벡터 검색 라이브러리이므로, 단순한 `SET`/`GET` 명령 대신 인덱스 스키마로 작업합니다. 다음 코드를 `app.py`에 복사하여 스키마를 정의하고 인덱스를 만드세요.

        ```python
        from redisvl.index import SearchIndex

        schema = {
            "index": {"name": "bikes", "prefix": "bike"},
            "fields": [
                {"name": "model", "type": "text"},
                {"name": "price", "type": "numeric"},
            ],
        }

        index = SearchIndex.from_dict(schema, redis_url="redis://localhost:6379")
        index.create(overwrite=True)
        ```

        데이터 로드와 벡터 검색 실행을 포함한 전체 절차는 [RedisVL 시작하기 안내서](../ai/redisvl/user_guide/getting_started.md)를 참고하세요.

3. 연결 문자열 추가하기

    2단계의 예제는 `localhost:6379`에 연결하며, Redis Open Source를 로컬에서 실행 중이라면 그대로 작동합니다. 그렇지 않으면 [Redis Cloud 연결 마법사](https://cloud.redis.io)나 [Redis Software 연결 세부 정보](https://redis.io/docs/latest/operate/rs/databases/connect/)에서 가져온 배포의 호스트, 포트, 비밀번호로 바꾸세요.

    === "Python"

        ```python
        r = redis.from_url("redis://default:<password>@<host>:<port>")
        ```

    === "Node.js"

        ```js
        const client = createClient({
          url: 'redis://default:<password>@<host>:<port>'
        });
        ```

    === "Java"

        ```java
        RedisClient jedis = RedisClient.create("redis://default:<password>@<host>:<port>");
        ```

    === "Go"

        ```go
        opt, err := redis.ParseURL("redis://default:<password>@<host>:<port>")
        if err != nil {
            panic(err)
        }
        client := redis.NewClient(opt)
        ```

    === "C#"

        ```csharp
        ConfigurationOptions conf = new ConfigurationOptions {
            EndPoints = { "<host>:<port>" },
            User = "default",
            Password = "<password>"
        };
        ConnectionMultiplexer redis = ConnectionMultiplexer.Connect(conf);
        ```

    === "Ruby"

        ```ruby
        r = Redis.new(url: "redis://default:<password>@<host>:<port>")
        ```

    === "C"

        `hiredis`는 호스트와 포트로 연결한 다음 별도의 명령으로 인증합니다.

        ```c
        redisContext *c = redisConnect("<host>", <port>);
        redisReply *reply = redisCommand(c, "AUTH %s", "<password>");
        freeReplyObject(reply);
        ```

    === "Rust"

        ```rust
        let client = redis::Client::open("redis://default:<password>@<host>:<port>")?;
        ```

    === "PHP"

        ```php
        $client = new Client([
            'scheme'   => 'tcp',
            'host'     => '<host>',
            'port'     => '<port>',
            'password' => '<password>',
        ]);
        ```

    === "RedisVL"

        ```python
        index = SearchIndex.from_dict(schema, redis_url="redis://default:<password>@<host>:<port>")
        ```

4. 애플리케이션 실행하기

    === "Python"

        ```sh
        python app.py
        ```

    === "Node.js"

        ```sh
        node index.js
        ```

    === "Java"

        ```sh
        mvn compile exec:java -Dexec.mainClass="org.example.Main"
        ```

    === "Go"

        ```sh
        go run main.go
        ```

    === "C#"

        ```sh
        dotnet run
        ```

    === "Ruby"

        ```sh
        ruby app.rb
        ```

    === "C"

        ```sh
        cc main.c -L/usr/local/lib -lhiredis -o app
        ./app
        ```

    === "Rust"

        ```sh
        cargo run
        ```

    === "PHP"

        ```sh
        php app.php
        ```

    === "RedisVL"

        ```sh
        python app.py
        ```

    각 프로그램은 저장한 다음 가져온 값인 `Process 134`를 출력합니다. (RedisVL의 예제는 대신 인덱스가 만들어졌음을 확인합니다.)

5. 사용 사례 살펴보기

    다음 각 빠른 시작은 특정 사용 사례에 대한 완전한 예제 애플리케이션을 보여 줍니다.

    - [데이터 구조 저장소](../get-started/data-store.md)
    - [문서 데이터베이스](../get-started/search-tutorial/index.md)
    - [벡터 데이터베이스](../get-started/search-tutorial/vector-search.md)

    사용하는 프로그래밍 언어의 코드 예제가 있는 전체 사용 사례 모음은 [Redis 사용 사례](../use-cases/index.md) 페이지를 참고하세요.

### 다음 단계

Redis로 개발하는 방법을 더 알아보려면 다음 자료를 참고하세요.

- [모든 클라이언트 라이브러리 살펴보기](../clients/index.md)
- [Redis 제품 개요](https://redis.io/docs/latest/operate/)
- [Redis로 개발하기](https://redis.io/docs/latest/develop/)
