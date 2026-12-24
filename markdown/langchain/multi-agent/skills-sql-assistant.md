<!-- 원문: https://docs.langchain.com/oss/python/langchain/multi-agent/skills-sql-assistant | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 필요할 때 불러오는 스킬로 SQL 어시스턴트 만들기

이 튜토리얼에서는 에이전트가 정보를 처음부터가 아니라 필요할 때 불러오는 컨텍스트 관리 기법인 **점진적 공개**를 사용해 **스킬**(특화된 프롬프트 기반 지시)을 구현하는 방법을 보여 줍니다. 에이전트는 시스템 프롬프트를 동적으로 변경하지 않고 도구 호출로 스킬을 불러와, 각 작업에 필요한 스킬만 발견하고 불러옵니다.

**사용 사례:** 대기업의 여러 비즈니스 버티컬에 걸쳐 SQL 쿼리 작성을 돕는 에이전트를 만든다고 상상해 보세요. 조직에는 버티컬마다 별도의 데이터 저장소가 있을 수도 있고, 테이블이 수천 개인 단일 모놀리식 데이터베이스가 있을 수도 있습니다. 어느 쪽이든 모든 스키마를 처음부터 불러오면 컨텍스트 윈도에 부담이 됩니다. 점진적 공개는 필요할 때 관련 스키마만 불러와 이를 해결합니다. 이 아키텍처를 사용하면 여러 제품 책임자와 이해관계자가 자신의 비즈니스 버티컬을 위한 스킬을 독립적으로 기여하고 유지 관리할 수도 있습니다.

**만들 것:** 두 가지 스킬(판매 분석과 재고 관리)이 있는 SQL 쿼리 어시스턴트입니다. 에이전트는 시스템 프롬프트에서 가벼운 스킬 설명을 보고, 사용자의 쿼리와 관련 있을 때만 도구 호출로 전체 데이터베이스 스키마와 비즈니스 로직을 불러옵니다.

!!! note

    쿼리 실행, 오류 수정, 검증이 있는 SQL 에이전트의 전체 예제는 [SQL 에이전트 튜토리얼](../sql-agent.md)을 참고하세요. 이 튜토리얼은 모든 도메인에 적용할 수 있는 점진적 공개 패턴에 초점을 맞춥니다.

!!! tip

    점진적 공개는 확장 가능한 에이전트 스킬 시스템을 만드는 기법으로 Anthropic이 널리 알렸습니다. 이 접근법은 에이전트가 필요한 만큼만 정보를 불러오는 3단계 아키텍처(메타데이터 → 핵심 콘텐츠 → 상세 리소스)를 사용합니다. 이 기법에 대한 자세한 내용은 [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)를 참고하세요.

## 작동 방식

사용자가 SQL 쿼리를 요청할 때의 흐름은 다음과 같습니다.

```mermaid
%%{init: {'theme':'base', 'themeVariables': { 'primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD','lineColor':'#40668D','secondaryColor':'#F6FFDB','tertiaryColor':'#FDF3FF','tertiaryBorderColor':'#7E65AE','tertiaryTextColor':'#504B5F'}}}%%
flowchart TD
    Start([💬 User: Write SQL query<br/>for high-value customers]) --> SystemPrompt[📋 Agent sees skill descriptions:<br/>• sales_analytics<br/>• inventory_management]

    SystemPrompt --> Decide{🤔 Need sales schema}

    Decide --> LoadSkill[🔧 load_skill<br/>'sales_analytics']

    LoadSkill --> Schema[📊 Schema loaded:<br/>customers, orders tables<br/>+ business logic]

    Schema --> WriteQuery[✍️ Agent writes SQL query<br/>using schema knowledge]

    WriteQuery --> Response([✅ Returns valid SQL<br/>following business rules])

    %% Styling for light and dark modes
    classDef startEnd fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    classDef decision fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef enrichment fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class Start,Response startEnd
    class SystemPrompt,LoadSkill,WriteQuery process
    class Decide decision
    class Schema enrichment
```

**점진적 공개를 사용하는 이유:**

- **컨텍스트 사용량 감소**: 사용할 수 있는 모든 스킬이 아니라 작업에 필요한 2-3개의 스킬만 불러옵니다
- **팀 자율성 확보**: 여러 팀이 특화된 스킬을 독립적으로 개발할 수 있습니다(다른 다중 에이전트 아키텍처와 비슷함)
- **효율적인 확장**: 컨텍스트에 부담을 주지 않고 수십, 수백 개의 스킬을 추가합니다
- **대화 이력 단순화**: 대화 스레드가 하나인 단일 에이전트입니다

**스킬이란:** Claude Code가 널리 알린 스킬은 주로 프롬프트 기반이며, 특정 비즈니스 작업을 위한 특화된 지시를 담은 독립적인 단위입니다. Claude Code에서 스킬은 파일 시스템의 파일이 있는 디렉터리로 노출되고 파일 작업으로 발견됩니다. 스킬은 프롬프트로 동작을 안내하며, 도구 사용에 대한 정보를 제공하거나 코딩 에이전트가 실행할 샘플 코드를 포함할 수 있습니다.

!!! tip

    점진적 공개를 사용하는 스킬은 각 스킬이 검색 단위인 [RAG(검색 증강 생성)](https://docs.langchain.com/oss/python/deepagents/rag)의 한 형태로 볼 수 있습니다. 다만 반드시 임베딩이나 키워드 검색을 기반으로 하는 것은 아니며, 콘텐츠를 탐색하는 도구(파일 작업이나 이 튜토리얼의 직접 조회 등)를 기반으로 합니다.

**장단점:**

- **지연 시간**: 필요할 때 스킬을 불러오려면 추가 도구 호출이 필요하므로, 각 스킬이 필요한 첫 요청의 지연 시간이 늘어납니다
- **워크플로 제어**: 기본 구현은 프롬프팅에 의존해 스킬 사용을 안내합니다. 사용자 지정 로직 없이는 "항상 스킬 B보다 스킬 A를 먼저 시도"와 같은 엄격한 제약을 강제할 수 없습니다

!!! tip

    **자체 스킬 시스템 구현하기**

    (이 튜토리얼처럼) 자체 스킬 구현을 만들 때 핵심 개념은 필요할 때 정보를 불러오는 점진적 공개입니다. 그 밖의 구현은 완전히 유연합니다.

    - **저장소**: 데이터베이스, S3, 인메모리 데이터 구조, 기타 모든 백엔드
    - **발견**: 직접 조회(이 튜토리얼), 큰 스킬 컬렉션을 위한 RAG, 파일 시스템 스캔, API 호출
    - **불러오기 로직**: 지연 시간 특성을 사용자 지정하고, 스킬 콘텐츠를 검색하거나 관련성 순위를 매기는 로직 추가
    - **부수 효과**: 스킬과 연결된 도구를 노출하는 등 스킬을 불러올 때 일어나는 일 정의(8절에서 다룸)

    이 유연성 덕분에 성능, 저장소, 워크플로 제어에 관한 구체적인 요구 사항에 맞게 최적화할 수 있습니다.

## 준비

### 설치

이 튜토리얼에는 `langchain` 패키지가 필요합니다.

=== "pip"

    ```bash
    pip install langchain
    ```

=== "uv"

    ```bash
    uv add langchain
    ```

=== "conda"

    ```bash
    conda install langchain -c conda-forge
    ```

자세한 내용은 [설치 안내서](../install.md)를 참고하세요.

### LangSmith

에이전트 안에서 일어나는 일을 살펴보려면 [LangSmith](https://smith.langchain.com)를 설정하세요. 그런 다음 다음 환경 변수를 설정합니다.

=== "Shell"

    ```bash
    export LANGSMITH_TRACING="true"
    export LANGSMITH_API_KEY="..."
    ```

=== "Python"

    ```python
    import getpass
    import os

    os.environ["LANGSMITH_TRACING"] = "true"
    os.environ["LANGSMITH_API_KEY"] = getpass.getpass()
    ```

### LLM 선택하기

LangChain의 통합 모음에서 채팅 모델을 선택합니다.

=== "OpenAI"

    👉 [OpenAI 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/openai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["OPENAI_API_KEY"] = "sk-..."

        model = init_chat_model("gpt-6.1-sol")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import ChatOpenAI

        os.environ["OPENAI_API_KEY"] = "sk-..."

        model = ChatOpenAI(model="gpt-6.1-sol")
        ```

=== "Anthropic"

    👉 [Anthropic 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/anthropic)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[anthropic]"
        ```

    === "uv"

        ```bash
        uv add "langchain[anthropic]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["ANTHROPIC_API_KEY"] = "sk-..."

        model = init_chat_model("claude-sonnet-4-6")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_anthropic import ChatAnthropic

        os.environ["ANTHROPIC_API_KEY"] = "sk-..."

        model = ChatAnthropic(model="claude-sonnet-4-6")
        ```

=== "Azure"

    👉 [Azure 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/azure_chat_openai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["AZURE_OPENAI_API_KEY"] = "..."
        os.environ["AZURE_OPENAI_ENDPOINT"] = "..."
        os.environ["OPENAI_API_VERSION"] = "2025-03-01-preview"

        model = init_chat_model(
            "azure_openai:gpt-6.1-sol",
            azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"],
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import AzureChatOpenAI

        os.environ["AZURE_OPENAI_API_KEY"] = "..."
        os.environ["AZURE_OPENAI_ENDPOINT"] = "..."
        os.environ["OPENAI_API_VERSION"] = "2025-03-01-preview"

        model = AzureChatOpenAI(
            model="gpt-6.1-sol",
            azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"]
        )
        ```

=== "Google Gemini"

    👉 [Google GenAI 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/google_generative_ai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[google-genai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[google-genai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["GOOGLE_API_KEY"] = "..."

        model = init_chat_model("google_genai:gemini-4-hydrogen")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_google_genai import ChatGoogleGenerativeAI

        os.environ["GOOGLE_API_KEY"] = "..."

        model = ChatGoogleGenerativeAI(model="gemini-4-hydrogen")
        ```

=== "AWS Bedrock"

    👉 [AWS Bedrock 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/bedrock)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[aws]"
        ```

    === "uv"

        ```bash
        uv add "langchain[aws]"
        ```

    === "init_chat_model"

        ```python
        from langchain.chat_models import init_chat_model

        # Follow the steps here to configure your credentials:
        # https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html

        model = init_chat_model(
            "us.anthropic.claude-sonnet-4-6",
            model_provider="bedrock_converse",
        )
        ```

    === "모델 클래스"

        ```python
        from langchain_aws import ChatBedrock

        model = ChatBedrock(model="us.anthropic.claude-sonnet-4-6")
        ```

=== "HuggingFace"

    👉 [HuggingFace 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/huggingface)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[huggingface]"
        ```

    === "uv"

        ```bash
        uv add "langchain[huggingface]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["HUGGINGFACEHUB_API_TOKEN"] = "hf_..."

        model = init_chat_model(
            "microsoft/Phi-3-mini-4k-instruct",
            model_provider="huggingface",
            temperature=0.7,
            max_tokens=1024,
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint

        os.environ["HUGGINGFACEHUB_API_TOKEN"] = "hf_..."

        llm = HuggingFaceEndpoint(
            repo_id="microsoft/Phi-3-mini-4k-instruct",
            temperature=0.7,
            max_length=1024,
        )
        model = ChatHuggingFace(llm=llm)
        ```

=== "OpenRouter"

    👉 [OpenRouter 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/openrouter)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain-openrouter"
        ```

    === "uv"

        ```bash
        uv add "langchain-openrouter"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["OPENROUTER_API_KEY"] = "sk-..."

        model = init_chat_model(
            "auto",
            model_provider="openrouter",
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openrouter import ChatOpenRouter

        os.environ["OPENROUTER_API_KEY"] = "sk-..."

        model = ChatOpenRouter(model="auto")
        ```

=== "Vercel AI Gateway"

    👉 [Vercel AI Gateway 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/vercel-ai-gateway)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["AI_GATEWAY_API_KEY"] = "vck_..."

        model = init_chat_model(
            "openai:anthropic/claude-sonnet-4-6",
            base_url="https://ai-gateway.vercel.sh/v1",
            api_key=os.environ["AI_GATEWAY_API_KEY"],
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import ChatOpenAI

        os.environ["AI_GATEWAY_API_KEY"] = "vck_..."

        model = ChatOpenAI(
            model="anthropic/claude-sonnet-4-6",
            base_url="https://ai-gateway.vercel.sh/v1",
            api_key=os.environ["AI_GATEWAY_API_KEY"],
        )
        ```

## 1. 스킬 정의하기

먼저 스킬의 구조를 정의합니다. 각 스킬에는 이름, 간단한 설명(시스템 프롬프트에 표시), 전체 콘텐츠(필요할 때 불러옴)가 있습니다.

```python hl_lines="3"
from typing import TypedDict

class Skill(TypedDict):
    """A skill that can be progressively disclosed to the agent."""
    name: str  # Unique identifier for the skill
    description: str  # 1-2 sentence description to show in system prompt
    content: str  # Full skill content with detailed instructions
```

이제 SQL 쿼리 어시스턴트의 예제 스킬을 정의합니다. 스킬은 **설명은 가볍고**(에이전트에 처음부터 표시) **콘텐츠는 상세하도록**(필요할 때만 불러옴) 설계됩니다.

??? note "전체 스킬 정의 보기"

    ```python
    SKILLS: list[Skill] = [
        {
            "name": "sales_analytics",
            "description": "Database schema and business logic for sales data analysis including customers, orders, and revenue.",
            "content": """# Sales Analytics Schema

    ## Tables

    ### customers
    - customer_id (PRIMARY KEY)
    - name
    - email
    - signup_date
    - status (active/inactive)
    - customer_tier (bronze/silver/gold/platinum)

    ### orders
    - order_id (PRIMARY KEY)
    - customer_id (FOREIGN KEY -> customers)
    - order_date
    - status (pending/completed/cancelled/refunded)
    - total_amount
    - sales_region (north/south/east/west)

    ### order_items
    - item_id (PRIMARY KEY)
    - order_id (FOREIGN KEY -> orders)
    - product_id
    - quantity
    - unit_price
    - discount_percent

    ## Business Logic

    **Active customers**: status = 'active' AND signup_date <= CURRENT_DATE - INTERVAL '90 days'

    **Revenue calculation**: Only count orders with status = 'completed'. Use total_amount from orders table, which already accounts for discounts.

    **Customer lifetime value (CLV)**: Sum of all completed order amounts for a customer.

    **High-value orders**: Orders with total_amount > 1000

    ## Example Query

    -- Get top 10 customers by revenue in the last quarter
    SELECT
        c.customer_id,
        c.name,
        c.customer_tier,
        SUM(o.total_amount) as total_revenue
    FROM customers c
    JOIN orders o ON c.customer_id = o.customer_id
    WHERE o.status = 'completed'
      AND o.order_date >= CURRENT_DATE - INTERVAL '3 months'
    GROUP BY c.customer_id, c.name, c.customer_tier
    ORDER BY total_revenue DESC
    LIMIT 10;
    """,
        },
        {
            "name": "inventory_management",
            "description": "Database schema and business logic for inventory tracking including products, warehouses, and stock levels.",
            "content": """# Inventory Management Schema

    ## Tables

    ### products
    - product_id (PRIMARY KEY)
    - product_name
    - sku
    - category
    - unit_cost
    - reorder_point (minimum stock level before reordering)
    - discontinued (boolean)

    ### warehouses
    - warehouse_id (PRIMARY KEY)
    - warehouse_name
    - location
    - capacity

    ### inventory
    - inventory_id (PRIMARY KEY)
    - product_id (FOREIGN KEY -> products)
    - warehouse_id (FOREIGN KEY -> warehouses)
    - quantity_on_hand
    - last_updated

    ### stock_movements
    - movement_id (PRIMARY KEY)
    - product_id (FOREIGN KEY -> products)
    - warehouse_id (FOREIGN KEY -> warehouses)
    - movement_type (inbound/outbound/transfer/adjustment)
    - quantity (positive for inbound, negative for outbound)
    - movement_date
    - reference_number

    ## Business Logic

    **Available stock**: quantity_on_hand from inventory table where quantity_on_hand > 0

    **Products needing reorder**: Products where total quantity_on_hand across all warehouses is less than or equal to the product's reorder_point

    **Active products only**: Exclude products where discontinued = true unless specifically analyzing discontinued items

    **Stock valuation**: quantity_on_hand * unit_cost for each product

    ## Example Query

    -- Find products below reorder point across all warehouses
    SELECT
        p.product_id,
        p.product_name,
        p.reorder_point,
        SUM(i.quantity_on_hand) as total_stock,
        p.unit_cost,
        (p.reorder_point - SUM(i.quantity_on_hand)) as units_to_reorder
    FROM products p
    JOIN inventory i ON p.product_id = i.product_id
    WHERE p.discontinued = false
    GROUP BY p.product_id, p.product_name, p.reorder_point, p.unit_cost
    HAVING SUM(i.quantity_on_hand) <= p.reorder_point
    ORDER BY units_to_reorder DESC;
    """,
        },
    ]
    ```

## 2. 스킬을 불러오는 도구 만들기

필요할 때 전체 스킬 콘텐츠를 불러오는 도구를 만듭니다.

```python hl_lines="3 17"
from langchain.tools import tool

@tool
def load_skill(skill_name: str) -> str:
    """Load the full content of a skill into the agent's context.

    Use this when you need detailed information about how to handle a specific
    type of request. This will provide you with comprehensive instructions,
    policies, and guidelines for the skill area.

    Args:
        skill_name: The name of the skill to load (e.g., "expense_reporting", "travel_booking")
    """
    # Find and return the requested skill
    for skill in SKILLS:
        if skill["name"] == skill_name:
            return f"Loaded skill: {skill_name}\n\n{skill['content']}"

    # Skill not found
    available = ", ".join(s["name"] for s in SKILLS)
    return f"Skill '{skill_name}' not found. Available skills: {available}"
```

`load_skill` 도구는 전체 스킬 콘텐츠를 문자열로 반환하며, 이는 ToolMessage로 대화의 일부가 됩니다. 도구를 만들고 사용하는 자세한 방법은 [도구 안내서](../tools.md)를 참고하세요.

## 3. 스킬 미들웨어 만들기

스킬 설명을 시스템 프롬프트에 주입하는 사용자 지정 미들웨어를 만듭니다. 이 미들웨어는 전체 콘텐츠를 처음부터 불러오지 않고도 스킬을 발견할 수 있게 합니다.

!!! note

    이 안내서에서는 사용자 지정 미들웨어를 만드는 방법을 보여 줍니다. 미들웨어 개념과 패턴에 대한 포괄적인 안내는 [사용자 지정 미들웨어 문서](../middleware/custom.md)를 참고하세요.

```python hl_lines="5 9 28 29 30 31"
from langchain.agents.middleware import ModelRequest, ModelResponse, AgentMiddleware
from langchain.messages import SystemMessage
from typing import Callable

class SkillMiddleware(AgentMiddleware):
    """Middleware that injects skill descriptions into the system prompt."""

    # Register the load_skill tool as a class variable
    tools = [load_skill]

    def __init__(self):
        """Initialize and generate the skills prompt from SKILLS."""
        # Build skills prompt from the SKILLS list
        skills_list = []
        for skill in SKILLS:
            skills_list.append(
                f"- **{skill['name']}**: {skill['description']}"
            )
        self.skills_prompt = "\n".join(skills_list)

    def wrap_model_call(
        self,
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse],
    ) -> ModelResponse:
        """Sync: Inject skill descriptions into system prompt."""
        # Build the skills addendum
        skills_addendum = (
            f"\n\n## Available Skills\n\n{self.skills_prompt}\n\n"
            "Use the load_skill tool when you need detailed information "
            "about handling a specific type of request."
        )

        # Append to system message content blocks
        new_content = list(request.system_message.content_blocks) + [
            {"type": "text", "text": skills_addendum}
        ]
        new_system_message = SystemMessage(content=new_content)
        modified_request = request.override(system_message=new_system_message)
        return handler(modified_request)
```

미들웨어는 시스템 프롬프트에 스킬 설명을 덧붙여, 전체 콘텐츠를 불러오지 않고도 에이전트가 사용할 수 있는 스킬을 알게 합니다. `load_skill` 도구는 클래스 변수로 등록되어 에이전트가 사용할 수 있습니다.

!!! note

    **프로덕션 고려 사항**: 이 튜토리얼에서는 단순하게 하려고 `__init__`에서 스킬 목록을 불러옵니다. 프로덕션 시스템에서는 대신 `before_agent` 훅에서 스킬을 불러와, 최신 변경 사항(예: 새 스킬이 추가되거나 기존 스킬이 수정된 경우)을 반영하도록 주기적으로 새로 고치는 것이 좋을 수 있습니다. 자세한 내용은 [before_agent 훅 문서](../middleware/custom.md#node-style-hooks)를 참고하세요.

## 4. 스킬을 지원하는 에이전트 만들기

이제 스킬 미들웨어와 상태를 유지할 체크포인터로 에이전트를 만듭니다.

```python hl_lines="11"
from langchain.agents import create_agent
from langgraph.checkpoint.memory import InMemorySaver

# Create the agent with skill support
agent = create_agent(
    model,
    system_prompt=(
        "You are a SQL query assistant that helps users "
        "write queries against business databases."
    ),
    middleware=[SkillMiddleware()],
    checkpointer=InMemorySaver(),
)
```

이제 에이전트는 시스템 프롬프트에서 스킬 설명을 볼 수 있고, 필요하면 `load_skill`을 호출해 전체 스킬 콘텐츠를 가져올 수 있습니다. 체크포인터는 턴에 걸쳐 대화 이력을 유지합니다.

## 5. 점진적 공개 테스트하기

스킬별 지식이 필요한 질문으로 에이전트를 테스트합니다.

```python hl_lines="8"
from langchain_core.utils.uuid import uuid7

# Configuration for this conversation thread
thread_id = str(uuid7())
config = {"configurable": {"thread_id": thread_id}}

# Ask for a SQL query
result = agent.invoke(
    {
        "messages": [
            {
                "role": "user",
                "content": (
                    "Write a SQL query to find all customers "
                    "who made orders over $1000 in the last month"
                ),
            }
        ]
    },
    config
)

# Print the conversation
for message in result["messages"]:
    if hasattr(message, 'pretty_print'):
        message.pretty_print()
    else:
        print(f"{message.type}: {message.content}")
```

예상 출력은 다음과 같습니다.

```
================================ Human Message =================================

Write a SQL query to find all customers who made orders over $1000 in the last month
================================== Ai Message ==================================
Tool Calls:
  load_skill (call_abc123)
 Call ID: call_abc123
  Args:
    skill_name: sales_analytics
================================= Tool Message =================================
Name: load_skill

Loaded skill: sales_analytics

# Sales Analytics Schema

## Tables

### customers
- customer_id (PRIMARY KEY)
- name
- email
- signup_date
- status (active/inactive)
- customer_tier (bronze/silver/gold/platinum)

### orders
- order_id (PRIMARY KEY)
- customer_id (FOREIGN KEY -> customers)
- order_date
- status (pending/completed/cancelled/refunded)
- total_amount
- sales_region (north/south/east/west)

[... rest of schema ...]

## Business Logic

**High-value orders**: Orders with `total_amount > 1000`
**Revenue calculation**: Only count orders with `status = 'completed'`

================================== Ai Message ==================================

Here's a SQL query to find all customers who made orders over $1000 in the last month:

\`\`\`sql
SELECT DISTINCT
    c.customer_id,
    c.name,
    c.email,
    c.customer_tier
FROM customers c
JOIN orders o ON c.customer_id = o.customer_id
WHERE o.total_amount > 1000
  AND o.status = 'completed'
  AND o.order_date >= CURRENT_DATE - INTERVAL '1 month'
ORDER BY c.customer_id;
\`\`\`

This query:
- Joins customers with their orders
- Filters for high-value orders (>$1000) using the total_amount field
- Only includes completed orders (as per the business logic)
- Restricts to orders from the last month
- Returns distinct customers to avoid duplicates if they made multiple qualifying orders
```

에이전트는 시스템 프롬프트에서 가벼운 스킬 설명을 보고, 질문에 판매 데이터베이스 지식이 필요하다는 것을 인식하고, `load_skill("sales_analytics")`를 호출해 전체 스키마와 비즈니스 로직을 얻은 다음, 그 정보를 사용해 데이터베이스 관례를 따르는 올바른 쿼리를 작성했습니다.

## 6. 고급: 사용자 지정 상태로 제약 추가하기

??? note "선택: 불러온 스킬을 추적하고 도구 제약 강제하기"

    특정 스킬을 불러온 뒤에만 특정 도구를 사용할 수 있도록 제약을 추가할 수 있습니다. 이를 위해서는 어떤 스킬을 불러왔는지 사용자 지정 에이전트 상태에서 추적해야 합니다.

    ### 사용자 지정 상태 정의하기

    먼저 불러온 스킬을 추적하도록 에이전트 상태를 확장합니다.

    ```python hl_lines="3 4"
    from langchain.agents.middleware import AgentState

    class CustomState(AgentState):
        skills_loaded: NotRequired[list[str]]  # Track which skills have been loaded
    ```

    ### 상태를 수정하도록 load_skill 업데이트하기

    스킬을 불러올 때 상태를 업데이트하도록 `load_skill` 도구를 수정합니다.

    ```python hl_lines="1 3 6 22 23 24 25 26 27 28 29 30 31 32"
    from langgraph.types import Command
    from langchain.tools import tool, ToolRuntime
    from langchain.messages import ToolMessage

    @tool
    def load_skill(skill_name: str, runtime: ToolRuntime) -> Command:
        """Load the full content of a skill into the agent's context.

        Use this when you need detailed information about how to handle a specific
        type of request. This will provide you with comprehensive instructions,
        policies, and guidelines for the skill area.

        Args:
            skill_name: The name of the skill to load
        """
        # Find and return the requested skill
        for skill in SKILLS:
            if skill["name"] == skill_name:
                skill_content = f"Loaded skill: {skill_name}\n\n{skill['content']}"

                # Update state to track loaded skill
                return Command(
                    update={
                        "messages": [
                            ToolMessage(
                                content=skill_content,
                                tool_call_id=runtime.tool_call_id,
                            )
                        ],
                        "skills_loaded": [skill_name],
                    }
                )

        # Skill not found
        available = ", ".join(s["name"] for s in SKILLS)
        return Command(
            update={
                "messages": [
                    ToolMessage(
                        content=f"Skill '{skill_name}' not found. Available skills: {available}",
                        tool_call_id=runtime.tool_call_id,
                    )
                ]
            }
        )
    ```

    ### 제약이 있는 도구 만들기

    특정 스킬을 불러온 뒤에만 사용할 수 있는 도구를 만듭니다.

    ```python hl_lines="2 17 19 20 21 22 23 24"
    @tool
    def write_sql_query(
        query: str,
        vertical: str,
        runtime: ToolRuntime,
    ) -> str:
        """Write and validate a SQL query for a specific business vertical.

        This tool helps format and validate SQL queries. You must load the
        appropriate skill first to understand the database schema.

        Args:
            query: The SQL query to write
            vertical: The business vertical (sales_analytics or inventory_management)
        """
        # Check if the required skill has been loaded
        skills_loaded = runtime.state.get("skills_loaded", [])

        if vertical not in skills_loaded:
            return (
                f"Error: You must load the '{vertical}' skill first "
                f"to understand the database schema before writing queries. "
                f"Use load_skill('{vertical}') to load the schema."
            )

        # Validate and format the query
        return (
            f"SQL Query for {vertical}:\n\n"
            f"```sql\n{query}\n```\n\n"
            f"✓ Query validated against {vertical} schema\n"
            f"Ready to execute against the database."
        )
    ```

    ### 미들웨어와 에이전트 업데이트하기

    사용자 지정 상태 스키마를 사용하도록 미들웨어를 업데이트합니다.

    ```python hl_lines="1 4 5"
    class SkillMiddleware(AgentMiddleware[CustomState]):
        """Middleware that injects skill descriptions into the system prompt."""

        state_schema = CustomState
        tools = [load_skill, write_sql_query]

        # ... rest of the middleware implementation stays the same
    ```

    제약이 있는 도구를 등록하는 미들웨어로 에이전트를 만듭니다.

    ```python hl_lines="7"
    agent = create_agent(
        model,
        system_prompt=(
            "You are a SQL query assistant that helps users "
            "write queries against business databases."
        ),
        middleware=[SkillMiddleware()],
        checkpointer=InMemorySaver(),
    )
    ```

    이제 에이전트가 필요한 스킬을 불러오기 전에 `write_sql_query`를 사용하려 하면, 알맞은 스킬(예: `sales_analytics`나 `inventory_management`)을 먼저 불러오라는 오류 메시지를 받습니다. 덕분에 에이전트는 쿼리를 검증하기 전에 필요한 스키마 지식을 갖추게 됩니다.

## 전체 예제

??? note "실행할 수 있는 전체 스크립트 보기"

    이 튜토리얼의 모든 조각을 결합한, 실행할 수 있는 전체 구현은 다음과 같습니다.

    ```python
    from langchain_core.utils.uuid import uuid7
    from typing import TypedDict, NotRequired
    from langchain.tools import tool
    from langchain.agents import create_agent
    from langchain.agents.middleware import ModelRequest, ModelResponse, AgentMiddleware
    from langchain.messages import SystemMessage
    from langgraph.checkpoint.memory import InMemorySaver
    from typing import Callable

    # Define skill structure
    class Skill(TypedDict):
        """A skill that can be progressively disclosed to the agent."""
        name: str
        description: str
        content: str

    # Define skills with schemas and business logic
    SKILLS: list[Skill] = [
        {
            "name": "sales_analytics",
            "description": "Database schema and business logic for sales data analysis including customers, orders, and revenue.",
            "content": """# Sales Analytics Schema

    ## Tables

    ### customers
    - customer_id (PRIMARY KEY)
    - name
    - email
    - signup_date
    - status (active/inactive)
    - customer_tier (bronze/silver/gold/platinum)

    ### orders
    - order_id (PRIMARY KEY)
    - customer_id (FOREIGN KEY -> customers)
    - order_date
    - status (pending/completed/cancelled/refunded)
    - total_amount
    - sales_region (north/south/east/west)

    ### order_items
    - item_id (PRIMARY KEY)
    - order_id (FOREIGN KEY -> orders)
    - product_id
    - quantity
    - unit_price
    - discount_percent

    ## Business Logic

    **Active customers**: status = 'active' AND signup_date <= CURRENT_DATE - INTERVAL '90 days'

    **Revenue calculation**: Only count orders with status = 'completed'. Use total_amount from orders table, which already accounts for discounts.

    **Customer lifetime value (CLV)**: Sum of all completed order amounts for a customer.

    **High-value orders**: Orders with total_amount > 1000

    ## Example Query

    -- Get top 10 customers by revenue in the last quarter
    SELECT
        c.customer_id,
        c.name,
        c.customer_tier,
        SUM(o.total_amount) as total_revenue
    FROM customers c
    JOIN orders o ON c.customer_id = o.customer_id
    WHERE o.status = 'completed'
      AND o.order_date >= CURRENT_DATE - INTERVAL '3 months'
    GROUP BY c.customer_id, c.name, c.customer_tier
    ORDER BY total_revenue DESC
    LIMIT 10;
    """,
        },
        {
            "name": "inventory_management",
            "description": "Database schema and business logic for inventory tracking including products, warehouses, and stock levels.",
            "content": """# Inventory Management Schema

    ## Tables

    ### products
    - product_id (PRIMARY KEY)
    - product_name
    - sku
    - category
    - unit_cost
    - reorder_point (minimum stock level before reordering)
    - discontinued (boolean)

    ### warehouses
    - warehouse_id (PRIMARY KEY)
    - warehouse_name
    - location
    - capacity

    ### inventory
    - inventory_id (PRIMARY KEY)
    - product_id (FOREIGN KEY -> products)
    - warehouse_id (FOREIGN KEY -> warehouses)
    - quantity_on_hand
    - last_updated

    ### stock_movements
    - movement_id (PRIMARY KEY)
    - product_id (FOREIGN KEY -> products)
    - warehouse_id (FOREIGN KEY -> warehouses)
    - movement_type (inbound/outbound/transfer/adjustment)
    - quantity (positive for inbound, negative for outbound)
    - movement_date
    - reference_number

    ## Business Logic

    **Available stock**: quantity_on_hand from inventory table where quantity_on_hand > 0

    **Products needing reorder**: Products where total quantity_on_hand across all warehouses is less than or equal to the product's reorder_point

    **Active products only**: Exclude products where discontinued = true unless specifically analyzing discontinued items

    **Stock valuation**: quantity_on_hand * unit_cost for each product

    ## Example Query

    -- Find products below reorder point across all warehouses
    SELECT
        p.product_id,
        p.product_name,
        p.reorder_point,
        SUM(i.quantity_on_hand) as total_stock,
        p.unit_cost,
        (p.reorder_point - SUM(i.quantity_on_hand)) as units_to_reorder
    FROM products p
    JOIN inventory i ON p.product_id = i.product_id
    WHERE p.discontinued = false
    GROUP BY p.product_id, p.product_name, p.reorder_point, p.unit_cost
    HAVING SUM(i.quantity_on_hand) <= p.reorder_point
    ORDER BY units_to_reorder DESC;
    """,
        },
    ]

    # Create skill loading tool
    @tool
    def load_skill(skill_name: str) -> str:
        """Load the full content of a skill into the agent's context.

        Use this when you need detailed information about how to handle a specific
        type of request. This will provide you with comprehensive instructions,
        policies, and guidelines for the skill area.

        Args:
            skill_name: The name of the skill to load (e.g., "sales_analytics", "inventory_management")
        """
        # Find and return the requested skill
        for skill in SKILLS:
            if skill["name"] == skill_name:
                return f"Loaded skill: {skill_name}\n\n{skill['content']}"

        # Skill not found
        available = ", ".join(s["name"] for s in SKILLS)
        return f"Skill '{skill_name}' not found. Available skills: {available}"

    # Create skill middleware
    class SkillMiddleware(AgentMiddleware):
        """Middleware that injects skill descriptions into the system prompt."""

        # Register the load_skill tool as a class variable
        tools = [load_skill]

        def __init__(self):
            """Initialize and generate the skills prompt from SKILLS."""
            # Build skills prompt from the SKILLS list
            skills_list = []
            for skill in SKILLS:
                skills_list.append(
                    f"- **{skill['name']}**: {skill['description']}"
                )
            self.skills_prompt = "\n".join(skills_list)

        def wrap_model_call(
            self,
            request: ModelRequest,
            handler: Callable[[ModelRequest], ModelResponse],
        ) -> ModelResponse:
            """Sync: Inject skill descriptions into system prompt."""
            # Build the skills addendum
            skills_addendum = (
                f"\n\n## Available Skills\n\n{self.skills_prompt}\n\n"
                "Use the load_skill tool when you need detailed information "
                "about handling a specific type of request."
            )

            # Append to system message content blocks
            new_content = list(request.system_message.content_blocks) + [
                {"type": "text", "text": skills_addendum}
            ]
            new_system_message = SystemMessage(content=new_content)
            modified_request = request.override(system_message=new_system_message)
            return handler(modified_request)

    # Initialize your chat model (replace with your model)
    # Example: from langchain_anthropic import ChatAnthropic
    # model = ChatAnthropic(model="claude-sonnet-4-6")
    from langchain_openai import ChatOpenAI
    model = ChatOpenAI(model="gpt-6.1-sol")

    # Create the agent with skill support
    agent = create_agent(
        model,
        system_prompt=(
            "You are a SQL query assistant that helps users "
            "write queries against business databases."
        ),
        middleware=[SkillMiddleware()],
        checkpointer=InMemorySaver(),
    )

    # Example usage
    if __name__ == "__main__":
        # Configuration for this conversation thread
        thread_id = str(uuid7())
        config = {"configurable": {"thread_id": thread_id}}

        # Ask for a SQL query
        result = agent.invoke(
            {
                "messages": [
                    {
                        "role": "user",
                        "content": (
                            "Write a SQL query to find all customers "
                            "who made orders over $1000 in the last month"
                        ),
                    }
                ]
            },
            config
        )

        # Print the conversation
        for message in result["messages"]:
            if hasattr(message, 'pretty_print'):
                message.pretty_print()
            else:
                print(f"{message.type}: {message.content}")
    ```

    이 전체 예제에는 다음이 포함됩니다.

    - 전체 데이터베이스 스키마가 있는 스킬 정의
    - 필요할 때 불러오기 위한 `load_skill` 도구
    - 스킬 설명을 시스템 프롬프트에 주입하는 `SkillMiddleware`
    - 미들웨어와 체크포인터를 사용한 에이전트 생성
    - 에이전트가 스킬을 불러와 SQL 쿼리를 작성하는 방법을 보여 주는 사용 예

    이를 실행하려면 다음이 필요합니다.

    1. 필요한 패키지를 설치합니다: `pip install langchain langchain-openai langgraph`
    2. API 키를 설정합니다(예: `export OPENAI_API_KEY=...`)
    3. 모델 초기화를 원하는 LLM 제공자로 바꿉니다

## 구현 변형

??? note "구현 옵션과 장단점 보기"

    이 튜토리얼에서는 스킬을 도구 호출로 불러오는 인메모리 Python 딕셔너리로 구현했습니다. 하지만 스킬로 점진적 공개를 구현하는 방법은 여러 가지입니다.

    **저장소 백엔드:**

    - **인메모리**(이 튜토리얼): Python 데이터 구조로 정의된 스킬. 접근이 빠르고 I/O 오버헤드가 없습니다
    - **파일 시스템**(Claude Code 접근법): 파일이 있는 디렉터리인 스킬. `read_file` 같은 파일 작업으로 발견합니다
    - **원격 저장소**: S3, 데이터베이스, Notion, API에 있는 스킬. 필요할 때 가져옵니다

    **스킬 발견**(에이전트가 어떤 스킬이 있는지 아는 방법):

    - **시스템 프롬프트에 나열**: 시스템 프롬프트에 스킬 설명 넣기(이 튜토리얼에서 사용)
    - **파일 기반**: 디렉터리를 스캔해 스킬 발견하기(Claude Code 접근법)
    - **레지스트리 기반**: 스킬 레지스트리 서비스나 API에 사용할 수 있는 스킬 쿼리하기
    - **동적 조회**: 도구 호출로 사용할 수 있는 스킬 나열하기

    **점진적 공개 전략**(스킬 콘텐츠를 불러오는 방법):

    - **한 번에 불러오기**: 도구 호출 한 번으로 전체 스킬 콘텐츠 불러오기(이 튜토리얼에서 사용)
    - **페이지 나누기**: 큰 스킬의 콘텐츠를 여러 페이지/청크로 불러오기
    - **검색 기반**: 특정 스킬의 콘텐츠 안에서 관련 절 검색하기(예: 스킬 파일에 grep/read 작업 사용)
    - **계층적**: 스킬 개요를 먼저 불러온 다음 특정 하위 절로 들어가기

    **크기 고려 사항**(보정되지 않은 대략적인 기준이므로 시스템에 맞게 최적화하세요):

    - **작은 스킬**(1K 토큰 미만 / ~750단어): 시스템 프롬프트에 직접 포함하고, 비용 절감과 빠른 응답을 위해 프롬프트 캐싱으로 캐싱할 수 있습니다
    - **중간 스킬**(1-10K 토큰 / ~750-7.5K단어): 컨텍스트 오버헤드를 피하도록 필요할 때 불러오면 도움이 됩니다(이 튜토리얼)
    - **큰 스킬**(10K 토큰 초과 / ~7.5K단어, 또는 컨텍스트 윈도의 5-10% 초과): 컨텍스트를 지나치게 소비하지 않도록 페이지 나누기, 검색 기반 불러오기, 계층적 탐색 같은 점진적 공개 기법을 사용해야 합니다

    선택은 요구 사항에 따라 달라집니다. 인메모리는 가장 빠르지만 스킬을 업데이트하려면 다시 배포해야 하고, 파일 기반이나 원격 저장소는 코드 변경 없이 스킬을 동적으로 관리할 수 있습니다.

## 점진적 공개와 컨텍스트 엔지니어링

??? note "퓨샷 프롬프팅 및 다른 기법과 결합하기"

    점진적 공개는 근본적으로 **[컨텍스트 엔지니어링](../context-engineering.md) 기법**입니다. 에이전트가 언제 어떤 정보를 사용할 수 있는지 관리하는 것입니다. 이 튜토리얼은 데이터베이스 스키마를 불러오는 데 초점을 맞췄지만 같은 원칙이 다른 종류의 컨텍스트에도 적용됩니다.

    ### 퓨샷 프롬프팅과 결합하기

    SQL 쿼리 사용 사례에서는 점진적 공개를 확장해 사용자의 쿼리와 일치하는 **퓨샷 예제**를 동적으로 불러올 수 있습니다.

    **접근법 예:**

    1. 사용자가 "6개월 동안 주문하지 않은 고객을 찾아 줘"라고 묻습니다
    2. 에이전트가 `sales_analytics` 스키마를 불러옵니다(이 튜토리얼에서 본 것처럼)
    3. 에이전트가 관련 예제 쿼리 2-3개도 불러옵니다(시맨틱 검색이나 태그 기반 조회 사용).

        - 비활성 고객을 찾는 쿼리
        - 날짜 기반 필터링이 있는 쿼리
        - 고객 테이블과 주문 테이블을 조인하는 쿼리

    4. 에이전트가 스키마 지식과 예제 패턴을 **모두** 사용해 쿼리를 작성합니다

    점진적 공개(필요할 때 스키마 불러오기)와 동적 퓨샷 프롬프팅(관련 예제 불러오기)을 결합하면, 근거 있는 고품질 출력을 제공하면서 큰 지식 베이스로 확장되는 강력한 컨텍스트 엔지니어링 패턴이 됩니다.

## 다음 단계

- 더 동적인 에이전트 동작을 위한 [미들웨어](../middleware/overview.md) 알아보기
- 에이전트 컨텍스트를 관리하는 [컨텍스트 엔지니어링](../context-engineering.md) 기법 살펴보기
- 순차 워크플로를 위한 [핸드오프 패턴](handoffs-customer-support.md) 살펴보기
- 병렬 작업 라우팅을 위한 [서브에이전트 패턴](subagents-personal-assistant.md) 읽기
- 특화된 에이전트에 대한 다른 접근법은 [다중 에이전트 패턴](index.md) 참고하기
- [LangSmith](https://smith.langchain.com)로 스킬 불러오기를 디버깅하고 모니터링하기
