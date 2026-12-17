import re

with open('web/src/components/buyer/BuyerDashboard.tsx', 'r') as f:
    content = f.read()

# We want to replace everything from `{activeFeed.map(post => (` to `    </div>\n  );\n};`
# But let's be careful. Let's replace the whole return block after the community banner.
# Actually, the easiest way is to find `{activeFeed.map(post => (` and replace until `    </div>\n  );\n};`

start_str = "          {activeFeed.map(post => ("
end_str = "    </div>\n  );\n};"

start_idx = content.find(start_str)
end_idx = content.find(end_str, start_idx)

if start_idx != -1 and end_idx != -1:
    new_content = content[:start_idx] + """          {activeFeed.map((post, index) => (
            <React.Fragment key={post.id}>
              <PostCard 
                post={post}
                feedType={feedType}
                currentUser={currentUser}
                commentText={typeof commentText === 'string' ? commentText : (commentText[post.id] || '')}
                setCommentText={setCommentText}
                activeCommentPostId={activeCommentPostId}
                postComments={postComments}
                toggleSave={toggleSave}
                savedPosts={savedPosts}
                toggleLike={toggleLike}
                toggleComments={toggleComments}
                handleShare={handleShare}
                submitComment={submitComment}
                handlePostComment={(id, e) => {
                  if(e.key === 'Enter') submitComment(id);
                }}
              />
              {index < activeFeed.length - 1 && (
                <div style={{ height: '12px', background: 'var(--bg-main)', width: '100%' }} />
              )}
            </React.Fragment>
          ))}
""" + content[end_idx:]
    with open('web/src/components/buyer/BuyerDashboard.tsx', 'w') as f:
        f.write(new_content)
    print("Success")
else:
    print("Failed to find boundaries")
