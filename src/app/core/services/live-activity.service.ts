import { Injectable, computed, inject } from '@angular/core';
import { ActivityEvent } from '../models/comment.model';
import { CommentDataService } from './comment-data.service';

@Injectable({ providedIn: 'root' })
export class LiveActivityService {
  private readonly dataService = inject(CommentDataService);

  readonly recentActivity = computed((): ActivityEvent[] =>
    [...this.dataService.allComments()]
      .sort((a, b) => b.commentDate.getTime() - a.commentDate.getTime())
      .slice(0, 8)
      .map((c, i) => ({
        id: c.commentId,
        articleName: c.articleName,
        sentiment: c.sentiment,
        userName: c.userName,
        minutesAgo: (i + 1) * 3,
      }))
  );
}
