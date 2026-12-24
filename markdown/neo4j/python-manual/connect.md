<!-- 원문: https://neo4j.com/docs/python-manual/current/connect/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 연결

[드라이버를 설치](install.md#install-driver)하고 [실행 중인 Neo4j 인스턴스](install.md#get-an-instance)가 있으면 애플리케이션을 데이터베이스에 연결할 준비가 된 것입니다.

## 데이터베이스에 연결하기 {#_connect_to_the_database}

[Driver](#Driver) 객체를 만들고 URL과 로그인 자격 증명을 제공하여 데이터베이스에 연결합니다.

```python
from neo4j import GraphDatabase

# URI examples: "neo4j://localhost", "neo4j+s://xxx.databases.neo4j.io"
URI = "<database-uri>"
AUTH = ("<username>", "<password>")

with GraphDatabase.driver(URI, auth=AUTH) as driver: (1)
    driver.verify_connectivity() (2)
    print("Connection established.")
```

- (1) `Driver` 인스턴스를 만드는 것은 데이터베이스에 *어떻게* 접근할지에 대한 정보만 제공할 뿐, 실제로 연결을 *맺지는* 않습니다. 연결은 첫 번째 쿼리가 실행될 때까지 미루어집니다.
- (2) 드라이버가 데이터베이스에 연결할 수 있는지(유효한 자격 증명, 호환되는 버전 등) 즉시 확인하려면 드라이버를 초기화한 뒤 `.verify_connectivity()` 메서드를 사용하세요. 실패하는 경우 [드라이버의 로그를 활성화](query-advanced.md#_logging)하면 문제를 진단하는 데 도움이 될 수 있습니다.

`Driver` 객체를 만들 때와 연결을 확인할 때 모두 여러 가지 [예외](https://neo4j.com/docs/api/python-driver/current/api.html#errors)가 발생할 수 있습니다. 오류 처리는 꽤 장황해질 수 있고 연결 오류가 있으면 이후 작업을 전혀 할 수 없으므로, 연결 중에 예외가 발생하면 프로그램이 중단되도록 두는 방법을 흔히 선택합니다.

**`Driver` 객체는 불변이고 스레드 안전하며 생성 비용이 큽니다**. 따라서 애플리케이션은 인스턴스를 하나만 만들어 전달해서 써야 합니다(`Driver` 인스턴스는 스레드 간에 공유할 수 있습니다). 서로 다른 여러 사용자로 데이터베이스를 쿼리해야 한다면 새 `Driver` 인스턴스를 만들지 말고 [가장(impersonation)](query-simple.md#impersonation)을 사용하세요. `Driver` 구성을 변경하려면 새 객체를 만들어야 합니다.

!!! tip "Tip"

    드라이버는 다른 [인증 방법](connect-advanced.md#authentication-methods)(kerberos, bearer, custom)도 지원합니다.

## Aura 인스턴스에 연결하기 {#_connect_to_an_aura_instance}

[Aura](#Aura) 인스턴스를 만들면 데이터베이스 연결 정보가 환경 변수로 담긴 텍스트 파일(이른바 *Dotenv 파일*)을 내려받게 됩니다. 파일 이름은 `Neo4j-a0a2fa1d-Created-2023-11-06.txt`와 같은 형식입니다.

그 파일에서 URI와 자격 증명을 직접 꺼내거나, 서드파티 패키지(예: [`python-dotenv`](https://pypi.org/project/python-dotenv/))를 사용해 불러올 수 있습니다.

```python
import dotenv
import os
from neo4j import GraphDatabase

load_status = dotenv.load_dotenv("Neo4j-a0a2fa1d-Created-2023-11-06.txt")
if load_status is False:
    raise RuntimeError('Environment variables not loaded.')

URI = os.getenv("NEO4J_URI")
AUTH = (os.getenv("NEO4J_USERNAME"), os.getenv("NEO4J_PASSWORD"))

with GraphDatabase.driver(URI, auth=AUTH) as driver:
    driver.verify_connectivity()
    print("Connection established.")
```

!!! tip "Tip"

    Aura는 단지 Neo4j의 *배포 방식* 중 하나이므로, Aura 인스턴스는 개념적으로 다른 Neo4j 인스턴스와 다르지 않습니다. 드라이버를 통해 Neo4j 데이터베이스와 상호 작용할 때는 대상이 Aura 인스턴스이든 다른 배포이든 차이가 없습니다.

## 클러스터에 연결하기 {#cluster}

[Neo4j 클러스터](https://neo4j.com/docs/operations-manual/current/clustering/)로 작업할 때는 클러스터의 배포 방식에 따라 몇 가지 방법으로 연결할 수 있습니다.

연결이 이루어지면 드라이버는 클러스터의 모든 시스템에 대한 정보(역할 포함)가 담긴 *라우팅 테이블*을 받고, 필요에 따라 요청을 프라이머리나 세컨더리로 보냅니다. 라우팅 테이블은 주기적으로 갱신됩니다.

- 여러 `A`/`AAAA` 레코드를 제공하는 호스트 이름으로 클러스터 멤버를 모두 [검색](https://neo4j.com/docs/operations-manual/current/clustering/setup/discovery/#clustering-discovery-dns)할 수 있다면, 그 호스트 이름과 포트를 사용할 수 있습니다.

- 클러스터 멤버의 주소를 알고 있지만 `A`/`AAAA` 레코드로 공개되어 있지 않다면, [사용자 정의 주소 리졸버](connect-advanced.md#custom-address-resolver)를 사용해 클라이언트 쪽에서 DNS 해석을 확장할 수 있습니다.

    ```python
    from neo4j import GraphDatabase

    def custom_resolver(socket_address):
        yield "server01.example.com", 7687
        yield "server02.example.com", 7687
        yield "server03.example.com", 7687
        yield "backup.example.org", 7687

    driver = GraphDatabase.driver(
        "neo4j://example.com:7687", auth=(USERNAME, PASSWORD),
        resolver=custom_resolver)
    ```

- 클러스터에 속한 아무 시스템의 주소를 사용할 수도 있습니다. 나머지는 드라이버가 찾아냅니다. 진입점으로 쓰는 시스템을 사용할 수 없게 되면 드라이버가 라우팅 테이블을 가져올 수 없으므로, 이 방법은 장애에 가장 취약합니다.

주소와 함께 `bolt[+s[sc]]://` 스킴을 사용하면 라우팅 테이블을 우회하여 클러스터의 특정 시스템에 연결할 수도 있습니다(자세한 내용은 [연결 URI](connect-advanced.md#_connection_uri) 참고).

## 연결 닫기 {#_close_connections}

연결이 실패하거나 런타임 오류가 발생한 경우에도 항상 `Driver` 객체를 닫아 할당된 모든 리소스를 해제하세요. `with` 문으로 `Driver` 객체를 인스턴스화하거나 `Driver.close()` 메서드를 명시적으로 호출합니다.

## 추가 연결 매개변수 {#_further_connection_parameters}

`Driver`의 다른 구성 매개변수와 추가 연결 설정은 [고급 연결 정보](connect-advanced.md)를 참고하세요.

## 용어집 {#_glossary}

<a id="LTS"></a>LTS
:   *장기 지원*(Long Term Support) 릴리스는 여러 해 동안 지원이 보장되는 릴리스입니다. Neo4j 4.4와 5.26이 LTS 버전입니다.

<a id="Aura"></a>Aura
:   [Aura](https://neo4j.com/product/auradb/)는 Neo4j의 완전관리형 클라우드 서비스입니다. 무료 요금제와 유료 요금제가 모두 있습니다.

<a id="Cypher"></a>Cypher
:   [Cypher](https://neo4j.com/docs/cypher-manual/current/introduction/cypher-overview/)는 데이터베이스에서 데이터를 가져올 수 있는 Neo4j의 그래프 쿼리 언어입니다. SQL과 비슷하지만 그래프를 위한 언어입니다.

<a id="APOC"></a>APOC
:   [Awesome Procedures On Cypher(APOC)](https://neo4j.com/docs/apoc/current/)는 Cypher 자체로는 쉽게 표현할 수 없는 (많은) 함수를 모아 놓은 라이브러리입니다.

<a id="Bolt"></a>Bolt
:   [Bolt](https://neo4j.com/docs/bolt/current/)는 Neo4j 인스턴스와 드라이버 사이의 상호 작용에 사용되는 프로토콜입니다. 기본적으로 포트 7687에서 수신 대기합니다.

<a id="ACID"></a>ACID
:   원자성(Atomicity), 일관성(Consistency), 격리성(Isolation), 지속성(Durability)(ACID)은 데이터베이스 트랜잭션이 안정적으로 처리되도록 보장하는 속성입니다. ACID를 준수하는 DBMS는 장애가 발생하더라도 데이터베이스의 데이터가 정확하고 일관되게 유지되도록 합니다.

<a id="eventual_consistency"></a>최종 일관성(eventual consistency)
:   모든 클러스터 멤버가 *어느 시점에는* 데이터의 최신 버전을 저장하게 된다고 보장하면 그 데이터베이스는 최종 일관성을 가집니다.

<a id="causal_consistency"></a>인과적 일관성(causal consistency)
:   클러스터의 모든 멤버가 읽기 쿼리와 쓰기 쿼리를 같은 순서로 보게 되면 그 데이터베이스는 인과적 일관성을 가집니다. 이는 *최종 일관성*보다 강한 보장입니다.

<a id="NULL"></a>NULL
:   널 표시는 타입이 아니라 값이 없음을 나타내는 자리표시자입니다. 자세한 내용은 [Cypher → `null` 다루기](https://neo4j.com/docs/cypher-manual/current/values-and-types/working-with-null/)를 참고하세요.

<a id="transaction"></a>트랜잭션(transaction)
:   트랜잭션은 전체가 *커밋*되거나 실패 시 *롤백*되는 작업 단위입니다. 은행 이체를 예로 들 수 있습니다. 은행 이체에는 여러 단계가 있지만, 한 계좌에서 돈이 빠져나갔는데 다른 계좌에는 입금되지 않는 일을 막으려면 *모든* 단계가 성공하거나 모두 되돌려져야 합니다.

<a id="backpressure"></a>백프레셔(backpressure)
:   백프레셔는 데이터의 흐름에 반대로 작용하는 힘입니다. 클라이언트가 처리할 수 있는 속도보다 빠르게 들어오는 데이터에 압도되지 않도록 합니다.

<a id="bookmark"></a>북마크(bookmark)
:   *북마크*는 데이터베이스의 어떤 상태를 나타내는 토큰입니다. 쿼리와 함께 하나 이상의 북마크를 전달하면, 서버는 북마크가 나타내는 상태가 확립되기 전에는 그 쿼리가 실행되지 않도록 합니다.

<a id="transaction_function"></a>트랜잭션 함수(transaction function)
:   트랜잭션 함수는 `execute_read` 또는 `execute_write` 호출로 실행되는 콜백입니다. 서버 장애가 발생하면 드라이버가 콜백을 자동으로 다시 실행합니다.

<a id="Driver"></a>드라이버(Driver)
:   [`Driver`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Driver) 객체는 Neo4j 데이터베이스와 연결을 맺는 데 필요한 세부 정보를 담고 있습니다.
