<!-- 원문: https://neo4j.com/docs/getting-started/languages-guides/community-drivers/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 커뮤니티 기여 라이브러리 {#community-drivers}

## 소개 {#_introduction}

공식적으로 지원되는 드라이버 외에 커뮤니티 대안도 찾을 수 있습니다. Neo4j 커뮤니티는 Java, .NET, JavaScript, Go, Python 드라이버 외에도 Ruby, PHP, Perl, Rust를 지원합니다. 관련 자료의 링크는 아래에 있습니다.

각 프로그래밍 언어 커뮤니티의 구성원은 Neo4j용 커뮤니티 드라이버를 개발하는 데 많은 시간과 애정을 쏟았습니다. 이 중 하나를 사용한다면 작성자에게 피드백을 보내 주세요.

!!! important "Important"

    커뮤니티 드라이버는 Neo4j 커뮤니티가 기꺼이 기여한 것입니다. 이 중 다수는 기능이 완전하고 잘 유지 관리되고 있지만, 그렇지 않은 것도 있을 수 있습니다. Neo4j는 이들의 사용성에 대해 어떠한 책임도 지지 않습니다.

## Ruby에서 Neo4j 사용하기 {#neo4j-ruby}

### Neo4j.rb {#neo4jrb-lib}

[Neo4j.rb 프로젝트](http://neo4jrb.io/)는 다음 Ruby gem으로 구성됩니다.

neo4j-ruby-driver
:  공식 드라이버와 일관된 API를 갖춘 Ruby용 Neo4j 드라이버입니다. Seabolt와 FFI를 기반으로 합니다. (JRuby를 포함한) 모든 Ruby와 Seabolt가 지원하는 모든 플랫폼에서 사용할 수 있습니다.

neo4j-java-driver
:  공식 Java 구현을 기반으로 하는 Ruby용 Neo4j 드라이버입니다. Java 드라이버를 감싸는 얇은 래퍼를 제공합니다(JRuby에서만 가능).

activegraph
:  Neo4j 그래프 데이터베이스용 객체 그래프 매퍼(Object-Graph-Mapper, OGM)입니다. ActiveRecord가 확립한 API 규칙을 따르면서도 Neo4j의 특성을 살리려고 합니다. 위의 드라이버 중 하나가 필요합니다.

neo4j-rake_tasks
:  프로젝트 안에서 Neo4j 데이터베이스를 설치하고 관리하기 위한 rake 작업 모음입니다.

|  |  |
| --- | --- |
| 웹사이트 | <https://neo4jrb.io/> |
| 작성자 | [Heinrich](https://twitter.com/klobuczek), [Amit](https://twitter.com/klobuczek), [Brian](http://twitter.com/cheerfulstoic), [Chris](https://twitter.com/subvertallchris), [Andreas](https://twitter.com/ronge) |
| 패키지 | [neo4j-ruby-driver](https://rubygems.org/gems/neo4j-ruby-driver), [neo4j-java-driver](https://rubygems.org/gems/neo4j-java-driver), [activegraph](https://rubygems.org/gems/activegraph) |
| 소스 | <https://github.com/neo4jrb> |
| 문서 | <https://neo4jrb.readthedocs.org/en/latest/> |
| 블로그 | <https://blog.brian-underwood.codes/> |
| 프로토콜 | Bolt |

## PHP에서 Neo4j 사용하기 {#neo4j-php}

또는 어떤 시스템에든 Neo4j를 설치한 다음 Bolt API와 HTTP API를 통해 접근할 수 있습니다. Bolt API와 HTTP API를 통해 가장 쉽게 개발하려면 [Neo4j PHP 클라이언트](https://github.com/laudis-technologies/neo4j-php-client#roadmap)를 권장합니다. [PHP Bolt](https://github.com/stefanak-michal/Bolt) 라이브러리를 통해 Bolt 프로토콜에 직접 접근할 수도 있습니다.

### Neo4j PHP 클라이언트 {#Client}

**Neo4j PHP 클라이언트**는 여러 프로토콜을 지원하는 클라이언트입니다. Neo4j 3.5부터 최신 버전까지 **HTTP**와 **Bolt**를 지원합니다.

활발하게 개발되고 있습니다. 자세한 내용은 [Github 페이지](https://github.com/laudis-technologies/neo4j-php-client)의 README 파일을 참고하세요.

|  |  |
| --- | --- |
| 작성자 | [Ghlen Nagels](https://www.linkedin.com/in/ghlen-nagels-1b6663134/) |
| 소스 | <https://github.com/neo4j-php/neo4j-php-client> |
| 패키지 | <https://packagist.org/packages/laudis/neo4j-php-client> |
| PHP | 7.4 / 8.0+ |
| Neo4j | 3.5 / 4.0+ / 5.0+ |
| 프로토콜 | Bolt, HTTP |
| 예제 앱 | <https://github.com/neo4j-examples/movies-neo4j-php-client> |

### PHP Bolt {#bolt}

PHP로 작성된 Bolt 프로토콜용 저수준 드라이버입니다.

|  |  |
| --- | --- |
| 작성자 | [Michal Stefanak](https://www.linkedin.com/in/michalstefanak/) |
| 소스 | <https://github.com/stefanak-michal/php-bolt-driver> |
| PHP | 8.1+ |
| Neo4j | 3.0+ / 4.0+ / 5.0+ |
| 프로토콜 | Bolt |

## Perl에서 Neo4j 사용하기 {#neo4j-perl}

### Neo4j::Driver {#neo4j-driver}

이 Perl 드라이버를 사용하면 공식 Neo4j 드라이버와 같은 클래스와 메서드 호출을 사용하여 Neo4j 서버와 상호 작용할 수 있습니다. HTTPS와 Bolt도 (현재 실험적으로) 지원합니다.

|  |  |
| --- | --- |
| 작성자 | Arne Johannessen |
| 패키지 | <https://metacpan.org/release/Neo4j-Driver> |
| 소스 | <https://github.com/johannessen/neo4j-driver-perl> |

### Neo4j::Bolt {#neo4j-bolt}

Mark Jensen이 만든 또 다른 드라이버입니다. Bolt 네트워크 프로토콜을 구현하는 libneo4j-client C 라이브러리를 감싸는 Perl 래퍼로 구현되어 있습니다.

|  |  |
| --- | --- |
| 작성자 | [Mark A. Jensen](https://www.linkedin.com/in/fortinbras) |
| 소스 | <https://github.com/majensen/perlbolt> |

## Java 커뮤니티 드라이버 {#java-community-drivers}

### Scala: neotypes {#neo4j-scala}

|  |  |
| --- | --- |
| 작성자 | [Dmitry Fedosov](https://twitter.com/dimafeng) |
| 소스 | <https://github.com/neotypes/neotypes> |
| 문서 | <https://neotypes.github.io/neotypes/> |
| 블로그 게시물 | <http://dimafeng.com/2018/12/27/neotypes-1/> |
| 예제 | <https://github.com/neotypes/examples> |

## .NET 커뮤니티 드라이버 {#dotnet-community-drivers}

### Neo4jClient {#neo4jclient-lib}

IntelliSense를 사용하여 C#에서 Cypher 쿼리를 쉽게 작성할 수 있게 하는 .NET용 Neo4j 클라이언트입니다. 기본 CRUD와 레거시 인덱싱도 지원합니다.

|  |  |
| --- | --- |
| 소스 | <https://github.com/DotNet4Neo4j/neo4jclient> |
| NuGet 패키지 | <https://nuget.org/packages/neo4jclient> |
| 작성자 | [Charlotte Skardon](http://twitter.com/cskardon) [Tatham Oddie](http://twitter.com/tathamoddie) |
| 문서 | <https://github.com/DotNet4Neo4j/Neo4jClient/wiki> |
| 예제 | <https://github.com/neo4j-examples/movies-dotnet-neo4jclient> |
| 프로토콜 | Bolt, HTTP |

### Neo4j.Driver.Extensions {#neo4j-driver-extensions}

`Neo4j.Driver.Extensions`는 상용구를 줄이고 엔티티 클래스에 쉽게 매핑할 수 있도록 공식 드라이버 API에 대한 확장 메서드 모음을 제공합니다.

|  |  |
| --- | --- |
| 소스 | <https://github.com/DotNet4Neo4j/Neo4j.Driver.Extensions> |
| NuGet 패키지 | <https://nuget.org/packages/neo4j.driver.extensions> |
| 작성자 | [Charlotte Skardon](http://twitter.com/cskardon) |
| 문서 | [소개 블로그 게시물](https://xclave.co.uk/2020/10/06/using-neo4j-driver-now-you-can-extend-it/) |

## Python 커뮤니티 드라이버 {#python-community-drivers}

### Neomodel {#neomodel-lib}

Neo4j Python 드라이버 위에 구축된 객체 그래프 매퍼입니다. 익숙한 Django 스타일의 노드 정의와 강력한 쿼리 API를 제공하며, 스레드 안전성과 완전한 트랜잭션 지원을 갖추고 있습니다. Django 플러그인 [django_neomodel](https://github.com/neo4j-contrib/django-neomodel)도 사용할 수 있습니다.

|  |  |
| --- | --- |
| 작성자 | Athanasios Anastasiou, Robin Edwards |
| 패키지 | <https://pypi.python.org/pypi/neomodel> |
| 소스 | <http://github.com/neo4j-contrib/neomodel> |
| 문서 | <https://neomodel.readthedocs.io/en/latest/> |
| Python | 2.7 / 3.3+ |
| 프로토콜 | Bolt |
| 예제 | <https://github.com/neo4j-examples/neo4j-movies-python-neomodel> |

## Go 커뮤니티 드라이버 {#go-community-drivers}

### GoGM: Golang 객체 그래프 매퍼 {#golang-bolt}

|  |  |
| --- | --- |
| 작성자 | [Eric Solender](https://github.com/erictg), Mindstand의 CTO이자 공동 창립자 |
| 소스 | <https://github.com/z5labs/gogm> |
| 문서 | <https://github.com/mindstand/gogm/blob/master/README.md> |

## Rust에서 Neo4j 사용하기 {#neo4j-rust}

### neo4rs {#neo4rs}

[neo4rs 드라이버](https://github.com/neo4j-labs/neo4rs)를 사용하여 Rust에서 Neo4j를 사용할 수 있습니다. **neo4rs**는 Neo4j 4.4부터 최신 버전까지 **Bolt**를 통해 Neo4j를 사용하는 것을 지원합니다.

[Neo4j 커뮤니티 Discord](https://discord.com/invite/neo4j)의 [`#drivers`](https://discord.com/channels/787399249741479977/1052516552517357588) 채널에서 질문할 수도 있습니다.

|  |  |
| --- | --- |
| 작성자 | [knutwalker](https://github.com/knutwalker) |
| 소스 | <https://github.com/neo4j-labs/neo4rs> |
| 패키지 | [crates.io의 neo4rs](https://crates.io/crates/neo4rs) |
| 문서 | [docs.rs의 neo4rs](https://docs.rs/neo4rs/latest/neo4rs/) |
| 예제 | <https://github.com/neo4j-examples/movies-rust-bolt> |
| Rust | 1.75+ |
| Neo4j | 4.4+ |
| 프로토콜 | Bolt |
