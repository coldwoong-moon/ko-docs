<!-- 원문: https://neo4j.com/docs/getting-started/cypher/cypher-sql/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# Cypher와 SQL 비교

![Northwind 데이터세트를 사용한 표 형식 데이터와 그래프의 비교](../../../../neo4j/getting-started/_images/relational-vs-graph.svg)

[Cypher와 SQL 사이에는 중요한 차이](https://neo4j.com/docs/cypher-manual/current/introduction/cypher-overview/#_cypher_and_sql_key_differences)가 있지만, 두 언어를 비교하고 SQL 문과 동등한 Cypher 문을 작성할 수 있습니다. 비교를 더 잘 설명하기 위해 여기서는 [Northwind 데이터세트](../appendix/example-data.md)를 사용합니다.

!!! tip "Tip"

    그래프 데이터베이스와 관계형 데이터베이스의 차이점과 유사점에 대한 더 깊이 있는 설명은 [관계형 데이터베이스에서 그래프 데이터베이스로 전환하기](../appendix/graphdb-concepts/graphdb-vs-rdbms.md)를 참고하세요.

## 인덱싱 {#_indexing}

인덱스는 SQL과 Cypher 모두에서 사용할 수 있습니다. 인덱스를 사용하면 특정 노드 레이블과 속성의 조합을 더 효율적으로 검색할 수 있습니다.

[Cypher의 인덱스](https://neo4j.com/docs/cypher-manual/current/indexes/)는 쿼리의 시작점을 찾는 데만 사용되며, 이후의 모든 패턴 매칭은 그래프 구조를 통해 이루어집니다. Cypher는 범위, 텍스트, 포인트, 조회, 전문 검색, 벡터 인덱스를 [지원합니다](https://neo4j.com/docs/cypher-manual/current/indexes/syntax/).

Northwind 데이터세트에서 `productName`과 `unitPrice`에 인덱스를 추가하면 제품과 가격을 더 빠르게 검색할 수 있습니다.

| SQL | Cypher |
| --- | --- |
| `CREATE INDEX Product_productName ON products (product_name);`<br>`CREATE INDEX Product_unitPrice ON products (unit_price);` | `CREATE INDEX Product_productName IF NOT EXISTS FOR (p:Product) ON p.productName;`<br>`CREATE INDEX Product_unitPrice IF NOT EXISTS FOR (p:Product) ON p.unitPrice;` |

## 쿼리 예제 {#_query_examples}

### 레코드 선택하고 반환하기 {#_select_and_return_records}

| SQL | Cypher |
| --- | --- |
| SQL에서 레코드를 선택하고 반환하려면 `products` 테이블에서 모든 것을 선택합니다.<br><br>`SELECT p.*`<br>`FROM products as p;` | Cypher에서는 단순한 패턴, 즉 **레이블**이 `:Product`인 모든 노드를 `MATCH`하고 `RETURN`합니다.<br><br>`MATCH (p:Product)`<br>`RETURN p;` |

### 필드 접근, 정렬, 페이지 나누기 {#_field_access_ordering_and_paging}

모든 속성을 반환하는 대신 `ProductName`과 `UnitPrice`처럼 관심 있는 속성만 골라낼 수 있습니다.

| SQL | Cypher |
| --- | --- |
| SQL에서는 다음과 같이 항목을 가격순으로 정렬하고 가장 비싼 항목 10개를 반환합니다.<br><br>`SELECT p.ProductName, p.UnitPrice`<br>`FROM products as p`<br>`ORDER BY p.UnitPrice DESC`<br>`LIMIT 10;` | 패턴 매칭 부분을 제외하면 Cypher의 문도 비슷합니다.<br><br>`MATCH (p:Product)`<br>`RETURN p.productName, p.unitPrice`<br>`ORDER BY p.unitPrice DESC`<br>`LIMIT 10;` |

**결과**

| p.productName | p.unitPrice |
| --- | --- |
| "Côte de Blaye" | 263.5 |
| "Thüringer Rostbratwurst" | 123.79 |
| "Mishi Kobe Niku" | 97.0 |
| "Sir Rodney's Marmalade" | 81.0 |
| "Carnarvon Tigers" | 62.5 |
| "Raclette Courdavault" | 55.0 |
| "Manjimup Dried Apples" | 53.0 |
| "Tarte au sucre" | 49.3 |
| "Ipoh Coffee" | 46.0 |
| "Rössle Sauerkraut" | 45.6 |

!!! important "Important"

    Neo4j에서 레이블, 관계 타입, 프로퍼티 이름은 **대소문자를 구분**한다는 점을 기억하세요. 명명 규칙에 대한 자세한 내용은 [Cypher 매뉴얼 → 명명 규칙과 권장 사항](https://neo4j.com/docs/cypher-manual/current/syntax/naming/)을 참고하세요.

### 이름으로 단일 제품 찾기 {#_find_a_single_product_by_name}

데이터베이스를 쿼리하여 `Chocolade`라는 이름의 제품과 같은 단일 항목을 가져오는 방법은 여러 가지입니다. 예를 들어 동등 비교로 필터링할 수 있습니다.

| SQL | Cypher |
| --- | --- |
| SQL에서는 `WHERE` 절로 데이터를 필터링할 수 있습니다.<br><br>`SELECT p.ProductName, p.UnitPrice`<br>`FROM products AS p`<br>`WHERE p.ProductName = 'Chocolade';` | Cypher에서 `WHERE` 절은 `MATCH` 문에 속합니다.<br><br>`MATCH (p:Product)`<br>`WHERE p.productName = 'Chocolade'`<br>`RETURN p.productName, p.unitPrice;`<br><br>더 짧은 방법은 `MATCH` 문에서 레이블 `productName`으로 제품을 지정하는 것입니다.<br><br>`MATCH (p:Product {productName:'Chocolade'})`<br>`RETURN p.productName, p.unitPrice;` |

**결과**

| p.productName | p.unitPrice |
| --- | --- |
| "Chocolade" | 12.75 |

### 제품 필터링하기 {#_filter_products}

#### 리스트/범위로 필터링하기 {#_filter_by_listrange}

| SQL | Cypher |
| --- | --- |
| SQL에서는 `IN` 연산자를 사용할 수 있습니다.<br><br>`SELECT p.ProductName, p.UnitPrice`<br>`FROM products as p`<br>`WHERE p.ProductName IN ('Chocolade','Chai');` | Cypher는 `IN`과 그 밖의 컬렉션 함수, 술어, 변환을 포함하여 컬렉션을 완전히 지원합니다.<br><br>`MATCH (p:Product)`<br>`WHERE p.productName IN ['Chocolade','Chai']`<br>`RETURN p.productName, p.unitPrice;` |

**결과**

| p.productName | p.unitPrice |
| --- | --- |
| "Chocolade" | 12.75 |
| "Chai" | 18.0 |

#### 여러 숫자 술어와 텍스트 술어로 필터링하기 {#_filter_by_multiple_numeric_and_textual_predicates}

| SQL | Cypher |
| --- | --- |
| 이 쿼리는 이름이 "C"로 시작하고 가격이 100보다 큰 제품을 가져옵니다.<br><br>`SELECT p.ProductName, p.UnitPrice`<br>`FROM products AS p`<br>`WHERE p.ProductName LIKE 'C%' AND p.UnitPrice > 100;` | Cypher에서는 `LIKE` 연산자 대신 `STARTS WITH`, `CONTAINS`, `ENDS WITH` 연산자를 사용합니다.<br><br>`MATCH (p:Product)`<br>`WHERE p.productName STARTS WITH 'C' AND p.unitPrice > 100`<br>`RETURN p.productName, p.unitPrice;`<br><br>정규 표현식을 사용하여 이름이 "C"로 시작하는 모든 제품과 그 가격을 가져올 수도 있습니다.<br><br>`MATCH (p:Product)`<br>`WHERE p.productName =~ '^C.*'`<br>`RETURN p.productName, p.unitPrice` |

**결과**

| p.productName | p.unitPrice |
| --- | --- |
| "Côte de Blaye" | 263.5 |

### 제품과 고객 조인하기 {#_joining_products_with_customers}

| SQL | Cypher |
| --- | --- |
| SQL에서 `Chocolade`를 누가 샀는지 보려면 네 개의 테이블을 조인할 수 있습니다.<br><br>`SELECT DISTINCT c.CompanyName`<br>`FROM customers AS c`<br>`JOIN orders AS o ON (c.CustomerID = o.CustomerID)`<br>`JOIN order_details AS od ON (o.OrderID = od.OrderID)`<br>`JOIN products AS p ON (od.ProductID = p.ProductID)`<br>`WHERE p.ProductName = 'Chocolade';` | Cypher에서는 테이블을 `JOIN`할 필요가 없습니다. 대신 연결을 그래프 패턴으로 표현할 수 있습니다.<br><br>`MATCH (p:Product {productName:'Chocolade'})<-[:ORDERS]-(:Order)<-[:PURCHASED]-(c:Customer)`<br>`RETURN DISTINCT c.companyName;` |

**결과**

| c.companyName |
| --- |
| "Victuailles en stock" |
| "Ernst Handel" |
| "Antonio Moreno Taquería" |
| "Furia Bacalhau e Frutos do Mar" |
| "Around the Horn" |
| "Queen Cozinha" |

### 제품별 총 지출액 {#_total_spent_in_each_product}

제품 가격과 주문 수량을 합산하면 고객에 대한 제품별 집계 뷰를 얻을 수 있습니다. SQL과 Cypher 모두에서 `sum`, `count`, `avg`, `max`와 같은 집계 함수를 사용할 수 있습니다.

| SQL | Cypher |
| --- | --- |
| 어떤 회사(예: Drachenblut Delikatessen)가 제품별로 총 **얼마**를 지불했는지를 제품 주문이 없는 경우까지 포함하여 보려면, 다른 테이블에 일치하는 행이 없더라도 결과가 반환되도록 `OUTER JOINS`를 사용해야 합니다.<br><br>`SELECT p.Product_Name, sum(od.Unit_Price * od.Quantity) AS TotalPrice`<br>`FROM customers AS c`<br>`LEFT OUTER JOIN orders AS o ON (c.Customer_ID = o.Customer_ID)`<br>`LEFT OUTER JOIN order_details AS od ON (o.Order_ID = od.Order_ID)`<br>`LEFT OUTER JOIN products AS p ON (od.Product_ID = p.Product_ID)`<br>`WHERE c.Company_Name = 'Drachenblut Delikatessen'`<br>`GROUP BY p.Product_Name;` | Cypher에서는 주문 수량과 지출액을 계산하기 위해 `ORDERS` 관계의 `unitPrice` 프로퍼티를 정수로 바꾸어야 합니다.<br><br>`MATCH (p:Product)<-[o:ORDERS]-(order:Order)`<br>`SET o.unitPrice = toInteger(o.unitPrice)`<br>`RETURN o`<br><br>그런 다음 정보를 모으려는 회사를 `MATCH`하고, `OPTIONAL MATCH`로 그 회사의 구매 내역과 구입한 제품을 찾은 뒤, 합계를 `RETURN`합니다.<br><br>`MATCH (c:Customer {companyName:'Drachenblut Delikatessen'})`<br>`OPTIONAL MATCH (c)-[:PURCHASED]->(:Order)-[o:ORDERS]->(p:Product)`<br>`RETURN p.productName, toInteger(sum(o.unitPrice * o.quantity)) AS totalPrice` |

**결과**

| p.productName | totalPrice |
| --- | --- |
| "Gumbär Gummibärchen" | 372 |
| "Perth Pasties" | 640 |
| "Konbu" | 114 |
| "Jack's New England Clam Chowder" | 81 |
| "Queso Cabrales" | 420 |
| "Raclette Courdavault" | 1650 |
| "Lakkalikööri" | 168 |
| "Rhönbräu Klosterbier" | 72 |
| "Gorgonzola Telino" | 200 |

### 공급된 제품의 수 {#_amount_of_products_supplied}

앞의 예제에서는 집계를 언급하고 `SUM` 함수로 회사가 특정 제품을 구매하는 데 얼마를 지출했는지 알아보았습니다. Cypher에서는 `COUNT` 함수를 사용하여 예를 들어 공급업체가 제공하는 제품이 몇 개인지도 셀 수 있습니다.

| SQL | Cypher |
| --- | --- |
| SQL에서는 집계가 명시적이므로 `GROUP BY` 절에서 모든 그룹화 키를 다시 제공해야 합니다.<br><br>`SELECT s.CompanyName AS Supplier, COUNT(p.ProductID) AS NumberOfProducts`<br>`FROM Suppliers s`<br>`JOIN Products p ON s.SupplierID = p.SupplierID`<br>`GROUP BY s.CompanyName`<br>`ORDER BY NumberOfProducts DESC`<br>`LIMIT 5;` | Cypher에서는 집계를 위한 그룹화가 암시적입니다. 첫 번째 집계 함수를 사용하는 즉시 집계되지 않은 모든 열이 자동으로 그룹화 키가 됩니다.<br><br>`MATCH (s:Supplier)<-[:SUPPLIED_BY]-(p:Product)`<br>`RETURN s.companyName AS Supplier, COUNT(p) AS NumberOfProducts`<br>`ORDER BY NumberOfProducts DESC`<br>`LIMIT 5`<br><br>**참고**: `collect`, `percentileCont`, `stdDev`와 같은 추가 집계 함수도 사용할 수 있습니다. |

**결과**

| Supplier | NumberOfProducts |
| --- | --- |
| "Pavlova" | 5 |
| "Plutzer Lebensmittelgroßmärkte AG" | 5 |
| "Specialty Biscuits" | 4 |
| "New Orleans Cajun Delights" | 4 |
| "Grandma Kelly's Homestead" | 3 |

### 공급된 제품의 목록 {#_list_of_products_supplied}

Cypher에서는 `COLLECT` 함수를 사용하여 다른 노드에 연결된 모든 노드를 모을 수 있지만, SQL에는 이에 직접 대응하는 것이 없습니다.

| SQL | Cypher |
| --- | --- |
| SQL에서 공급업체가 제공하는 제품의 목록을 원한다면 `STRING_AGG`를 사용합니다.<br><br>`SELECT s.CompanyName AS Supplier, STRING_AGG(p.ProductName, ', ' ORDER BY p.ProductName) AS ProductsSupplied`<br>`FROM Suppliers s`<br>`JOIN Products p ON s.SupplierID = p.SupplierID`<br>`GROUP BY s.CompanyName`<br>`ORDER BY s.CompanyName`<br>`LIMIT 5;` | Cypher에서는 SQL처럼 구조를 반환하거나, 값을 컬렉션(리스트, 배열)으로 집계하는 `collect()` 집계 함수를 사용할 수 있습니다. 이렇게 하면 자식 값의 인라인 컬렉션을 담은 행이 부모마다 하나씩만 반환됩니다.<br><br>`MATCH (s:Supplier)-[:SUPPLIES]->(p:Product)`<br>`RETURN s.companyName AS Supplier, COLLECT(p.productName) AS ProductsSupplied`<br>`ORDER BY Supplier`<br>`LIMIT 5`<br><br>**참고**: 중첩된 값에도 적용됩니다. |

**결과**

| Supplier | ProductsSupplied |
| --- | --- |
| "Aux joyeux ecclésiastiques" | ["Côte de Blaye", "Chartreuse verte"] |
| "Bigfoot Breweries" | ["Sasquatch Ale", "Laughing Lumberjack Lager", "Steeleye Stout"] |
| "Cooperativa de Quesos 'Las Cabras'" | ["Queso Manchego La Pastora", "Queso Cabrales"] |
| "Escargots Nouveaux" | ["Escargots de Bourgogne"] |
| "Exotic Liquids" | ["Aniseed Syrup", "Chang", "Chai"] |
