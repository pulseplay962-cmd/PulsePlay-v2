import { supabase } from "../lib/supabase";


export type NewsArticle = {

    id: string;

    title:string;

    slug:string;

    excerpt:string;

    content:string;

    image:string;

    category:string;

    author:string;

    published:boolean | string;

    featured:boolean;

    status?:string;

    ai_generated?:boolean;

    created_at?:string;

    published_at?:string | null;

    meta_description?:string | null;

    facebook_post?:string | null;

    image_prompt?:string | null;

    hashtags?:string[] | null;

    source_url?:string | null;

    source_name?:string | null;

};



// ================================
// Create Slug
// ================================

function createSlug(title:string){

    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g,"-")
        .replace(/(^-|-$)/g,"");

}





// ================================
// Get All News
// ================================

export async function getNews(){

    const {data,error}=

        await supabase
            .from("news")
            .select("*")
            .order(
                "created_at",
                {
                    ascending:false
                }
            );


    if(error){

        throw error;

    }


    return (data || []) as NewsArticle[];

}





// ================================
// Get Published News
// ================================

const NEWS_ACTIVE_WINDOW_DAYS = 30;

function isWithinActiveNewsWindow(article: NewsArticle) {
    const dateValue = article.published_at || article.created_at;

    // Keep records with missing or invalid dates visible rather than hiding them unexpectedly.
    if (!dateValue) {
        return true;
    }

    const publishedTime = new Date(dateValue).getTime();

    if (!Number.isFinite(publishedTime)) {
        return true;
    }

    const ageInMilliseconds = Date.now() - publishedTime;
    const activeWindowMilliseconds =
        NEWS_ACTIVE_WINDOW_DAYS * 24 * 60 * 60 * 1000;

    return ageInMilliseconds < activeWindowMilliseconds;
}

export async function getPublishedNews(options: { includeArchived?: boolean } = {}) {
    const { data, error } = await supabase
        .from("news")
        .select("*")
        .eq("published", "true")
        .eq("status", "published")
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    const articles = (data || []) as NewsArticle[];

    return options.includeArchived
        ? articles
        : articles.filter(isWithinActiveNewsWindow);
}



// ================================
// Get Featured News
// ================================

export async function getFeaturedNews(){

    const {data,error}=

        await supabase
            .from("news")
            .select("*")
            .eq(
                "featured",
                true
            )
            .eq(
                "published",
                "true"
            )
            .eq(
                "status",
                "published"
            )
            .order(
                "created_at",
                {
                    ascending:false
                }
            );


    if(error){

        throw error;

    }


    return ((data || []) as NewsArticle[]).filter(isWithinActiveNewsWindow);

}





// ================================
// Get News By Slug
// ================================

export async function getNewsBySlug(
    slug: string
) {

    console.log(
        "🔥 NEWS LOOKUP START:",
        slug
    );


    const { data, error } =
        await supabase
            .from("news")
            .select("*")
            .eq("slug", slug)
            .eq("published", "true")
            .eq("status", "published")
            .maybeSingle();


    console.log(
        "🔥 NEWS LOOKUP RESULT:",
        {
            slug,
            data,
            error,
        }
    );


    if (error) {

        console.error(
            "❌ NEWS LOOKUP ERROR:",
            error
        );

        throw error;

    }


    if (!data) {

        console.warn(
            "⚠️ NEWS LOOKUP RETURNED NULL:",
            slug
        );

    }


    return data as NewsArticle | null;

}





// ================================
// Add News
// ================================

function normalizeManualNewsTitle(value:string){
    return String(value || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g," ")
        .trim()
        .replace(/\s+/g," ");
}

function normalizeManualNewsUrl(value?:string | null){
    return String(value || "").trim().replace(/\/$/,"").toLowerCase();
}

export async function addNews(
    article:Omit<NewsArticle,"id">
){

    const {data:existing,error:lookupError}=await supabase
        .from("news")
        .select("id,title,slug,source_url")
        .limit(2000);

    if(lookupError){
        throw new Error("Unable to check existing articles for duplicates. Nothing was saved.");
    }

    const titleKey=normalizeManualNewsTitle(article.title);
    const slugKey=String(article.slug || "").trim().toLowerCase();
    const sourceKey=normalizeManualNewsUrl(article.source_url);

    const duplicate=(existing || []).find((item:any)=>{
        const existingTitle=normalizeManualNewsTitle(item.title || "");
        const existingSlug=String(item.slug || "").trim().toLowerCase();
        const existingSource=normalizeManualNewsUrl(item.source_url);
        return (titleKey && existingTitle===titleKey) ||
            (slugKey && existingSlug===slugKey) ||
            (sourceKey && existingSource===sourceKey);
    });

    if(duplicate){
        const reason=sourceKey && normalizeManualNewsUrl(duplicate.source_url)===sourceKey
            ? "An article with this source URL already exists."
            : "An article with this title or slug already exists.";
        throw new Error(reason + " Review the existing article before adding another copy.");
    }

    const {data,error}=await supabase
        .from("news")
        .insert([article])
        .select()
        .single();

    if(error){
        throw error;
    }

    return data as NewsArticle;

}





// ================================
// Update News
// ================================

export async function updateNews(
    id:string,
    article:Partial<NewsArticle>
){

    const {data,error}=

        await supabase
            .from("news")
            .update(article)
            .eq(
                "id",
                id
            )
            .select()
            .single();


    if(error){

        throw error;

    }


    return data as NewsArticle;

}





// ================================
// Delete News
// ================================

export async function deleteNews(
    id:string
){

    const {error}=

        await supabase
            .from("news")
            .delete()
            .eq(
                "id",
                id
            );


    if(error){

        throw error;

    }


    return true;

}





// ================================
// Save AI Draft
// ================================

export async function saveAIDraft(
    article:{
        title:string;
        content:string;
        type?:string;
    }
){

    const slug =
        createSlug(article.title);


    const {data,error}=

        await supabase
            .from("news")
            .insert([
                {

                    title:
                    article.title,

                    slug,

                    excerpt:
                    article.content.substring(
                        0,
                        180
                    ),

                    content:
                    article.content,

                    image:"",

                    category:
                    article.type || "Gaming",

                    featured:false,

                    published:"false",

                    author:
                    "PulsePlay AI",

                    status:
                    "draft",

                    ai_generated:true

                }
            ])
            .select()
            .single();



    if(error){

        throw error;

    }


    return data as NewsArticle;

}