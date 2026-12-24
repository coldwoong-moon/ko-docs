<!-- 원문: https://neo4j.com/docs/python-manual/current/install/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 설치

Neo4j Python 애플리케이션을 만들려면 먼저 Python 드라이버를 설치하고 연결할 Neo4j 데이터베이스 인스턴스를 준비해야 합니다.

!!! important "서버 호환성"

    `6.x` 계열의 최신 드라이버는 버전 4.4.x, 5.x, 2025.x, 2026.x의 Neo4j 인스턴스에 연결할 수 있습니다. 다음 메이저 릴리스와의 상위 호환성도 보장됩니다.

## 드라이버 설치하기 {#install-driver}

`pip`로 [Neo4j Python 드라이버](https://pypi.org/project/neo4j/)를 설치합니다(Python 3.11부터 3.15까지와 호환됩니다).

```bash
pip install neo4j
```

??? note "Python 개발 모드 활성화하기"

    개발할 때는 [개발 모드](https://docs.python.org/3/library/devmode.html)로 Python을 실행하면 API 오용과 성능 누수를 일찍 발견하는 데 도움이 될 수 있습니다. 명령줄 옵션 `-X dev`를 쓰거나 환경 변수 `PYTHONDEVMODE`를 `1`로 설정하면 됩니다.

    드라이버에서는 다음과 같은 효과가 있습니다.

    - 리소스를 제대로 닫지 않으면 `ResourceWarning`이 발생합니다.
    - 사용 중단된 API를 사용하면 `DeprecationWarning`이 발생합니다.
    - 드라이버의 디버그 모드가 활성화됩니다(환경 변수 `PYTHONNEO4JDEBUG`를 설정해도 같습니다).

!!! tip "Tip"

    [Python 드라이버용 Rust 확장](https://github.com/neo4j-drivers/neo4j-python-driver-rust-ext)은 일반 드라이버에 비해 [3배에서 10배의 속도 향상](https://medium.com/neo4j/neo4j-python-driver-10x-faster-with-rust-7059c56e8674)을 제공하는 대체 패키지입니다. `pip install neo4j-rust-ext`로 설치할 수 있으며, `neo4j` 패키지와 함께 설치해도 되고 대신 설치해도 됩니다. 사용 방법 면에서 두 라이브러리는 동일하며, 이 가이드의 모든 내용은 둘 모두에 적용됩니다.

!!! note "Note"

    외부 네트워크와 분리된 시스템에 드라이버를 설치하려면 [최신 드라이버](https://pypi.org/project/neo4j/) tarball을 내려받아 `pip install neo4j-<version>.tar.gz`로 설치하세요.

## Neo4j 인스턴스 준비하기 {#get-an-instance}

드라이버를 사용하려면 실행 중인 Neo4j 데이터베이스가 필요합니다. **로컬 인스턴스**를 띄우는 가장 쉬운 방법은 [Docker 컨테이너](https://neo4j.com/docs/operations-manual/current/docker/introduction/)를 사용하는 것입니다(`docker.io` 필요). 아래 명령은 관리자 사용자 이름을 `neo4j`로, 비밀번호를 `secretgraph`로 설정하고 Docker에서 최신 Neo4j 버전을 실행합니다.

```bash
docker run \
   -p7474:7474 \                       # forward port 7474 (HTTP)
   -p7687:7687 \                       # forward port 7687 (Bolt)
   -d \                                # run in background
   -e NEO4J_AUTH=neo4j/secretgraph \   # set login credentials
   neo4j:latest
```

또는 [Aura](#Aura)를 통해 무료 **클라우드 인스턴스**를 얻을 수 있습니다.

[시스템에 Neo4j를 설치](https://neo4j.com/deployment-center/)하거나, Neo4j Desktop을 사용해 로컬 개발 환경을 만들 수도 있습니다(프로덕션용은 아닙니다).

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
