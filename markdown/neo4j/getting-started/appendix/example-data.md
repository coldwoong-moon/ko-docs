<!-- 원문: https://neo4j.com/docs/getting-started/appendix/example-data/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 예제 데이터셋 {#example-data}

Neo4j는 제품을 시작하는 데 사용할 수 있는 다양한 예제 데이터셋을 제공합니다. 일부는 내장되어 있고, 일부는 GitHub 리포지토리에서 가져올 수 있습니다. 이 페이지에서는 이러한 데이터셋에 접근하는 방법을 보여 줍니다.

## 사용 가능한 데이터셋 {#_available_datasets}

이 목록에는 사용 가능한 모든 데이터셋과 설명, 여러 플랫폼에서 접근하는 방법이 포함되어 있습니다.

!!! important "Important"

    일부 데이터셋은 지속적으로 유지 관리되지 않습니다. 정보가 오래되었을 수 있습니다.

| GitHub | Aura | Neo4j Browser | 데모 서버 | 설명 |
| --- | --- | --- | --- | --- |
| [영화](https://github.com/neo4j-graph-examples/recommendations) | ✓ | `:guide movies` | [`movies`](https://demo.neo4jlabs.com:7473/browser/?dbms=neo4j://movies@demo.neo4jlabs.com&db=movies) | 함께 작업한 영화를 통해 연결된 배우와 감독이 있는 작은 그래프. 배우, 제작자, 감독이 태어난 연도와 영화가 개봉한 연도가 포함됩니다. |
| [Northwind](https://github.com/neo4j-graph-examples/northwind) | ✓ | `:guide northwind` | [`northwind`](https://demo.neo4jlabs.com:7473/browser/?dbms=neo4j://northwind@demo.neo4jlabs.com&db=northwind) | 제품, 주문, 고객, 공급업체, 직원이 있는 전통적인 소매 시스템을 나타내는 그래프. |
| [StackOverflow](https://github.com/neo4j-graph-examples/stackoverflow) | ✓ | `:guide stackoverflow` | [`stackoverflow`](https://demo.neo4jlabs.com:7473/browser/?dbms=neo4j://stackoverflow@demo.neo4jlabs.com&db=stackoverflow) | StackOverflow 웹사이트에서 가져온 사용자, 태그, Q&A 데이터를 포함하는 그래프. |
| [영화 추천](https://github.com/neo4j-graph-examples/recommendations) | ✓ | ✗ | [`recommendations`](https://demo.neo4jlabs.com:7473/browser/?dbms=neo4j://recommendations@demo.neo4jlabs.com&db=recommendations) | 개인화된 실시간 추천을 생성하기 위해 영화 리뷰 데이터셋을 사용하는 그래프 예제. |
| [범죄 수사(POLE)](https://github.com/neo4j-graph-examples/pole) | ✓ | ✗ | ✗ | 사람, 사물, 장소, 사건 간의 관계에 초점을 맞춘 Persons Objects Locations Events 예제 데이터 모델. |
| **의료 분석** | ✓ | ✗ | ✗ | FDA Adverse Event Reporting System(FAERS) 데이터셋을 사용하는 예제 그래프. FDA에 제출된 이상 반응 및 투약 오류 보고에 대한 정보가 들어 있습니다. |
| [Game of Thrones](https://github.com/neo4j-examples/game-of-thrones) | ✗ | `:guide got` | [`gameofthrones`](https://demo.neo4jlabs.com:7473/browser/?dbms=neo4j://gameofthrones@demo.neo4jlabs.com&db=gameofthrones) | George R. R. Martin의 시리즈 Game of Thrones를 바탕으로 한 그래프. 책 전체에서 등장인물 간의 상호 작용에 대한 정보가 들어 있습니다. |
| [FinCEN](https://github.com/jexp/fincen) | ✗ | ✗ | [`fincen`](https://demo.neo4jlabs.com:7473/browser/?dbms=neo4j://fincen@demo.neo4jlabs.com&db=fincen) | 자금 세탁에 관한 국제 탐사 보도 FinCEN Files의 데이터가 있는 그래프. |
| [Twitter](https://github.com/neo4j-graph-examples/twitter-v2) | ✗ | ✗ | [`twitter`](https://demo.neo4jlabs.com:7473/browser/?dbms=neo4j://twitter@demo.neo4jlabs.com&db=twitter) | 소셜 네트워크의 구조를 바탕으로 한, Neo4j의 Twitter 데이터가 있는 예제 그래프. |
| **BBC 레시피** | ✗ | `:guide recipes` | ✗ | BBC Good Foods의 데이터를 사용하는 그래프. 재료, 식단 유형, 레시피, 레시피 작성자에 대한 정보가 들어 있습니다. |
| **영국 기업** | ✗ | `:guide ukcompanies` | ✗ | 영국의 기업 등록, 토지 소유권, 정치 기부금 데이터에 대한 정보가 들어 있는 그래프. |
| **Airbnb 숙소** | ✗ | `:guide listings` | ✗ | Airbnb 숙소, 호스트, 후기에 대한 정보가 들어 있는 그래프. |
| **축구 이적** | ✗ | `:guide football_transfers` | ✗ | 이적 데이터가 있는 그래프. 선수, 클럽, 이적, 국가에 대한 정보가 포함됩니다. |
| [Neoflix](https://github.com/adam-cowley/neoflix) | ✗ | ✗ | [`neoflix`](https://demo.neo4jlabs.com:7473/browser/?dbms=neo4j://neoflix@demo.neo4jlabs.com&db=neoflix) | 개봉 상태와 날짜, 수익, 예산, 언어, 줄거리에 대한 정보를 포함한 300개 이상의 영화 노드가 있는 그래프. |
| **WordNet** | ✗ | ✗ | [`wordnet`](https://demo.neo4jlabs.com:7473/browser/?dbms=neo4j://wordnet@demo.neo4jlabs.com&db=wordnet) | 대규모 영어 어휘 데이터베이스인 WordNet의 데이터를 사용하는 그래프. 명사, 동사, 형용사, 부사를 각각 고유한 개념을 표현하는 인지적 동의어 집합(synset)으로 묶습니다. |
| [Panama Papers](https://github.com/neo4j-graph-examples/icij-paradise-papers) | ✗ | ✗ | ✗ | International Consortium of Investigative Journalists(ICIJ)의 Paradise Papers 데이터셋과 가이드. |
| [런던 대중교통망](https://github.com/neo4j-partners/neo4j-transport-for-london) | ✗ | ✗ | ✗ | 역과 지하철 노선에 대한 정보가 들어 있는 런던 대중교통망의 그래프. |
| [IT 관리](https://github.com/neo4j-graph-examples/network-management) | ✗ | ✗ | ✗ | 네트워크와 IT 관리를 나타내는 예제 그래프. 종속성 및 근본 원인 분석 등을 위한 정보가 들어 있습니다. |

## 내장 예제 {#_built_in_examples}

일부 예제 데이터셋은 Aura와 Neo4j Browser에서 가이드 형태로 바로 가져올 수 있습니다. 이를 사용하면 데이터셋을 만들거나 가져오고 탐색하는 방법을 배울 수 있습니다.

### Aura Learning Center {#_aura_learning_center}

[Aura 콘솔](https://neo4j.com/docs/aura)의 Learning Center를 통해 예제 데이터셋에 접근할 수 있습니다. 왼쪽 탐색 메뉴에서 모자 아이콘 ![가이드 아이콘](../../../../neo4j/getting-started/_images/icon-guides.svg)을 선택하면 학습 가이드로 제공되는 데이터셋 목록을 볼 수 있습니다.

![워크스페이스 가이드](../../../../neo4j/getting-started/_images/workspace-guides.jpg.webp)

### Neo4j Browser {#_neo4j_browser}

`:guide` 명령을 사용하여 내장 대화형 가이드 목록에 접근하거나, 앞에서 나열한 [명령](#_available_datasets)을 사용하여 가이드에 직접 접근할 수 있습니다.

![Browser 가이드](../../../../neo4j/getting-started/_images/browser-guides.png.webp)

## 데모 서버 {#_demo_server}

선택적으로 <https://demo.neo4jlabs.com:7473>의 데모 서버에 접근하여 공개적으로 사용할 수 있는 여러 데이터셋을 읽기 전용으로 탐색할 수 있습니다.

사용자 이름과 비밀번호는 데이터셋 이름과 같습니다. 예를 들어 `recommendations` 데이터셋의 경우 사용자 이름은 `recommendations`이고 비밀번호도 `recommendations`입니다.

전체 데이터셋 목록과 사용할 사용자 이름/비밀번호 항목은 [사용 가능한 데이터셋](#_available_datasets) 표에서 확인하세요.

## 데이터베이스 덤프 파일 {#_database_dump_files}

GitHub 리포지토리 [Neo4j graph examples](http://github.com/neo4j-graph-examples)에서 앞의 [사용 가능한 데이터셋](#_available_datasets) 표에 나열된 것을 포함한 여러 그래프 예제 데이터셋의 덤프 파일을 찾을 수 있습니다.

사용 중인 환경에 따라 이를 로드하는 방법은 여러 가지입니다.

- [Aura](https://neo4j.com/docs/aura/aurads/importing-data/import-db/#_import_database)
- [Neo4j Desktop](https://neo4j.com/docs/desktop-manual/current/operations/create-from-dump/)
- [Kubernetes](https://neo4j.com/docs/operations-manual/current/kubernetes/operations/dump-load/#kubernetes-neo4j-load)
- [Docker](https://neo4j.com/docs/operations-manual/current/docker/dump-load/)
- [Neo4j Admin](https://neo4j.com/docs/operations-manual/current/backup-restore/restore-dump/)

지원되는 다른 파일 형식을 포함하여 인스턴스에 데이터셋을 로드하는 더 많은 방법은 [데이터 가져오기](https://neo4j.com/docs/import/) 섹션에서도 확인할 수 있습니다.

!!! important "Important"

    일부 덤프 파일의 Neo4j 버전은 사용 중인 Neo4j 버전보다 오래되었을 수 있습니다. 이 경우 Neo4j에 로드하기 전에 `neo4j-admin database migrate` 명령을 사용하여 데이터베이스 덤프를 업그레이드해야 합니다. 이 명령은 중지된 데이터베이스에서만 실행할 수 있다는 점에 유의하세요. 자세한 내용은 [업그레이드 및 마이그레이션 가이드 → 데이터베이스 마이그레이션하기](https://neo4j.com/docs/upgrade-migration-guide/current/version-5/migration/migrate-databases/)를 참고하세요.
